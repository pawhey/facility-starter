import dayjs from 'dayjs';
import db from '../db.js';
import * as tpmRepo from '../repositories/tpmRepo.js';
import * as formsRepo from '../repositories/formsRepo.js';
import * as machinesRepo from '../repositories/machinesRepo.js';
import * as usersRepo from '../repositories/usersRepo.js';
import * as submissionsRepo from '../repositories/submissionsRepo.js';
import { broadcast } from '../services/events.js';
import { requireLeaderOrAdmin } from '../middleware/auth.js';
import { sendNotification } from '../services/notificationService.js';
import ExcelJS from 'exceljs';
const { listAssignments, listAssignmentsByUser, createAssignment, updateAssignment, deleteAssignment, getUserById, listSubmissionsApprovedInRange, listSubmissionsUnapprovedInRange, listPendingApprovals, approveSubmission } = tpmRepo;

// Helper function to get user contact info from app_config
function getUserContact(userId) {
  const configs = usersRepo.getAllConfig.all();
  const config = {};
  configs.forEach(c => config[c.key] = c.value);
  return {
    email: config[`user_${userId}_email`] || config.admin_email,
    phone: config[`user_${userId}_phone`] || config.admin_phone
  };
}

// Helper function to send assignment notification
async function sendAssignmentNotification(userId, formName, machineArea, dueDate) {
  const contact = getUserContact(userId);
  if (!contact.email && !contact.phone) return;

  const subject = `New TPM Assignment: ${formName}`;
  const message = `You have been assigned a new TPM task:\n\nForm: ${formName}\nArea: ${machineArea}\nDue Date: ${dueDate}\n\nPlease complete this assignment on time.`;

  try {
    await sendNotification({
      email: contact.email,
      phone: contact.phone,
      subject,
      message
    });
  } catch (error) {
    console.error('Failed to send assignment notification:', error);
  }
}

function toISODate(d){ return new Date(d.getTime() - d.getTimezoneOffset()*60000).toISOString().slice(0,10); }

function periodFor(schedule){
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();
  let start, end; // [start, end)
  const normalized = (schedule || '').toString().toLowerCase().trim();
  switch(normalized){
    case 'weekly': {
      // Start Monday of current week
      const n = new Date(now); const dow = (n.getDay()+6)%7; // 0..6 (Mon..Sun)
      n.setDate(n.getDate()-dow); n.setHours(0,0,0,0);
      start = n; const e = new Date(n); e.setDate(e.getDate()+7); end = e; break;
    }
    case 'monthly': {
      start = new Date(year, month, 1); end = new Date(year, month+1, 1); break;
    }
    case 'quarterly': {
      const qStartMonth = Math.floor(month/3)*3; start = new Date(year, qStartMonth, 1); end = new Date(year, qStartMonth+3, 1); break;
    }
    case 'semi annually':
    case 'semiannually':
    case 'semi_annually': {
      const sm = month < 6 ? 0 : 6; start = new Date(year, sm, 1); end = new Date(year, sm+6, 1); break;
    }
    case 'annually':
    case 'annual':
    case 'yearly': {
      start = new Date(year, 0, 1); end = new Date(year+1, 0, 1); break;
    }
    default: {
      // fallback monthly
      start = new Date(year, month, 1); end = new Date(year, month+1, 1);
    }
  }
  return { startISO: toISODate(start), endISO: toISODate(end), start, end };
}

export function listAllAssignments(req, res){
  if (req.user?.role === 'operator') return res.status(403).json({ error: 'Unauthorized' });
  try {
    const rows = listAssignments.all();

    // Batch fetch all TPM submissions
    const allApprovedStmt = db.prepare(`
      SELECT s.* FROM submissions s
      JOIN forms f ON f.id = s.form_id
      WHERE f.type = 'tpm' AND s.approved = 1
    `);
    const allUnapprovedStmt = db.prepare(`
      SELECT s.* FROM submissions s
      JOIN forms f ON f.id = s.form_id
      WHERE f.type = 'tpm' AND (s.approved IS NULL OR s.approved = 0)
    `);
    const allApproved = allApprovedStmt.all();
    const allUnapproved = allUnapprovedStmt.all();

    const data = rows.map(a => {
      const p = periodFor(a.schedule || 'Monthly');
      const approved = allApproved.filter(s =>
        s.form_id === a.form_id &&
        s.machine_id === a.machine_id &&
        s.schedule === a.schedule &&
        new Date(s.submitted_at) >= p.start &&
        new Date(s.submitted_at) < p.end
      );
      const unapproved = allUnapproved.filter(s =>
        s.form_id === a.form_id &&
        s.machine_id === a.machine_id &&
        s.schedule === a.schedule &&
        new Date(s.submitted_at) >= p.start &&
        new Date(s.submitted_at) < p.end
      );
      const done = (approved.length || 0) > 0;
      const submitted = !done && ((unapproved.length || 0) > 0);
      const due = (a.target_date || p.endISO || '').slice(0,10);
      const today = toISODate(new Date());
      const late = !done && !submitted && due && today > due;
      const status = done ? 'done' : (submitted ? 'submitted' : (late ? 'late' : 'pending'));
      return {
        ...a,
        period_start: p.startISO,
        period_end: p.endISO,
        due_date: a.target_date || p.endISO,
        status
      };
    });
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: 'Failed to list assignments' });
  }
}

export function listAssignmentsForUser(req, res){
  const uid = Number(req.user?.id);
  if (!uid) return res.json([]);
  const rows = listAssignmentsByUser.all(uid);
  res.json(rows);
}

export async function createAssign(req, res){
  const { user_id, machine_id, form_id, schedule, target_date, status } = req.body || {};
  if (!user_id || !machine_id || !form_id) return res.status(400).json({ error: 'user_id, machine_id, form_id required' });

  // If no schedule provided, try to get default from form
  let finalSchedule = schedule;
  if (!finalSchedule) {
    try {
      const form = formsRepo.getForm.get(form_id);
      if (form && form.schedule_options) {
        const options = Array.isArray(form.schedule_options) ? form.schedule_options :
                        typeof form.schedule_options === 'string' ? JSON.parse(form.schedule_options) : [];
        finalSchedule = options.length > 0 ? options[0] : 'Monthly';
      } else {
        finalSchedule = 'Monthly'; // fallback
      }
    } catch (e) {
      finalSchedule = 'Monthly'; // fallback
    }
  }

  const info = createAssignment.run(user_id, machine_id, form_id, String(finalSchedule), target_date);
  const id = info.lastInsertRowid;
  const rows = listAssignmentsByUser.all(user_id).filter(r => r.id === id);
  const assignment = rows[0] || { id };

  // Send notification to technician
  try {
    const p = periodFor(finalSchedule);
    const dueDate = target_date || p.endISO;
    await sendAssignmentNotification(user_id, assignment.form_name, assignment.area, dueDate);
  } catch (error) {
    console.error('Error sending assignment notification:', error);
  }

  try { broadcast('assignment_changed', assignment); } catch {}
  res.json(assignment);
}

// Bulk create assignments for a technician (or for an area) in one call
// Body: { user_id, area?, form_id?, schedule?, target_date? }
// Behavior:
// - If area provided, assign all machines in that area that have form_id set (or the provided form_id if given)
// - If no area, but form_id provided, assign all machines that use that form
// - Deduplicate existing (same user_id, machine_id, form_id, schedule)
export async function createAssignBulk(req, res){
  try {
    const { user_id, area, form_id, schedule, target_date } = req.body || {};
    if (!user_id) return res.status(400).json({ error: 'user_id required' });

    // select candidate machines
    let machines = [];
    if (area) {
      const listByArea = machinesRepo.listMachinesByArea.all(String(area).toUpperCase());
      machines = listByArea.filter(m => !!m.form_id || !!form_id);
    } else if (form_id) {
      const listAll = machinesRepo.listMachinesAll.all();
      machines = listAll.filter(m => m.form_id === Number(form_id));
    } else {
      return res.status(400).json({ error: 'area or form_id required' });
    }

    // Pre-fetch all forms and assignments for duplicate checking
    const allForms = {};
    const allAssignments = listAssignments.all();
    const duplicateMap = new Map();
    for (const a of allAssignments) {
      const key = `${a.user_id}-${a.machine_id}-${a.form_id}-${a.schedule}`;
      duplicateMap.set(key, true);
    }

    // Fetch all forms once
    const allFormsStmt = formsRepo.db.prepare('SELECT * FROM forms WHERE type = ?');
    const formsData = allFormsStmt.all('tpm');
    for (const f of formsData) {
      allForms[f.id] = f;
    }

    const created = [];
    const duplicates = [];
    for (const m of machines){
      // decide form and schedule
      const fid = form_id ?? m.form_id;
      if (!fid) continue;
      const form = allForms[fid];
      // Build schedule list: '*' means all schedules on the form (or default set)
      const allDefaults = ['Weekly','Monthly','Quarterly','Semi Annually','Annually'];
      let schedulesToCreate = [];
      if (schedule === '*') {
        let opts = [];
        try { opts = form?.schedule_options ? (Array.isArray(form.schedule_options) ? form.schedule_options : JSON.parse(form.schedule_options)) : []; } catch { opts = []; }
        schedulesToCreate = (opts && opts.length) ? opts : allDefaults;
      } else {
        let sch = schedule;
        if (!sch) {
          try {
            const opts = form?.schedule_options ? (Array.isArray(form.schedule_options) ? form.schedule_options : JSON.parse(form.schedule_options)) : [];
            sch = (opts && opts.length) ? opts[0] : 'Monthly';
          } catch { sch = 'Monthly'; }
        }
        schedulesToCreate = [sch];
      }

      for (const sch of schedulesToCreate){
        // check duplicate using map
        const key = `${user_id}-${m.id}-${fid}-${sch}`;
        const exists = duplicateMap.has(key);
        if (exists) { duplicates.push({ machine_id: m.id, form_id: fid, schedule: sch }); continue; }
        // create
        const info = createAssignment.run(user_id, m.id, fid, String(sch), target_date);
        created.push({ id: info.lastInsertRowid, machine_id: m.id, form_id: fid, schedule: sch });
      }
    }

    // Send notifications for bulk assignments
    if (created.length > 0) {
      try {
        // Get assignment details for notification
        const assignmentDetails = created.map(c => {
          const assignment = listAssignmentsByUser.all(user_id).find(a => a.id === c.id);
          if (assignment) {
            const p = periodFor(assignment.schedule);
            const dueDate = assignment.target_date || p.endISO;
            return {
              formName: assignment.form_name,
              area: assignment.area,
              dueDate
            };
          }
          return null;
        }).filter(Boolean);

        // Send a summary notification
        if (assignmentDetails.length > 0) {
          const firstDetail = assignmentDetails[0];
          const subject = `New TPM Assignments (${created.length} tasks)`;
          const message = `You have been assigned ${created.length} new TPM tasks:\n\nFirst task details:\nForm: ${firstDetail.formName}\nArea: ${firstDetail.area}\nDue Date: ${firstDetail.dueDate}\n\nPlease check your dashboard for all assignments.`;

          const contact = getUserContact(user_id);
          if (contact.email || contact.phone) {
            await sendNotification({
              email: contact.email,
              phone: contact.phone,
              subject,
              message
            });
          }
        }
      } catch (error) {
        console.error('Error sending bulk assignment notifications:', error);
      }
    }

    try { broadcast('assignment_changed', { user_id, created_count: created.length }); } catch {}
    res.json({ ok: true, created, duplicates });
  } catch (e) {
    res.status(500).json({ error: 'failed' });
  }
}

export function updateAssign(req, res){
  const id = Number(req.params.id);
  const { user_id, machine_id, form_id, schedule, active=1, target_date, status } = req.body || {};
  if (!id || !user_id || !machine_id || !form_id || !schedule) return res.status(400).json({ error: 'id, user_id, machine_id, form_id, schedule required' });
  updateAssignment.run(user_id, machine_id, form_id, String(schedule), active ? 1 : 0, target_date, status, id);
  try { broadcast('assignment_changed', { id, user_id, machine_id, form_id, schedule, target_date }); } catch {}
  res.json({ ok: true });
}

export async function exportAssignmentsXlsx(req, res){
  try {
    const rows = listAssignments.all();

    // Batch fetch all TPM submissions (same as listAllAssignments for consistency)
    const allApprovedStmt = db.prepare(`
      SELECT s.* FROM submissions s
      JOIN forms f ON f.id = s.form_id
      WHERE f.type = 'tpm' AND s.approved = 1
    `);
    const allUnapprovedStmt = db.prepare(`
      SELECT s.* FROM submissions s
      JOIN forms f ON f.id = s.form_id
      WHERE f.type = 'tpm' AND (s.approved IS NULL OR s.approved = 0)
    `);
    const allApproved = allApprovedStmt.all();
    const allUnapproved = allUnapprovedStmt.all();

    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('TPM Assignments');

    // Header
    ws.mergeCells('A1:H1');
    ws.getCell('A1').value = 'TPM Assignments';
    ws.getCell('A1').font = { bold: true, size: 14 };
    ws.addRow([]);
    ws.addRow(['Teknisi','Area','Mesin','Form','Jadwal','Periode','Target','Status']).font = { bold: true };

    // Data with computed status
    for (const a of rows){
      const p = periodFor(a.schedule||'Monthly');
      const appr = allApproved.filter(s =>
        s.form_id === a.form_id &&
        s.machine_id === a.machine_id &&
        s.schedule === a.schedule &&
        new Date(s.submitted_at) >= p.start &&
        new Date(s.submitted_at) < p.end
      );
      const unap = allUnapproved.filter(s =>
        s.form_id === a.form_id &&
        s.machine_id === a.machine_id &&
        s.schedule === a.schedule &&
        new Date(s.submitted_at) >= p.start &&
        new Date(s.submitted_at) < p.end
      );
      const done = (appr.length || 0) > 0; const submitted = !done && ((unap.length || 0) > 0);
      const due = (a.target_date || p.endISO || '').slice(0,10);
      const today = toISODate(new Date());
      const late = !done && !submitted && due && today > due;
      const status = done ? 'done' : (submitted ? 'submitted' : (late ? 'late' : 'pending'));
      ws.addRow([
        a.username,
        a.area,
        a.machine_name,
        a.form_name,
        a.schedule,
        `${p.startISO} s/d ${p.endISO}`,
        a.target_date || '',
        status
      ]);
    }

    // Widths & styles
    const widths = [18,12,20,24,14,26,14,12];
    widths.forEach((w,i) => ws.getColumn(i+1).width = w);
    ws.views = [{ state:'frozen', xSplit:0, ySplit:3 }];

    const buf = await wb.xlsx.writeBuffer();
    res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition','attachment; filename="tpm_assignments.xlsx"');
    res.send(Buffer.from(buf));
  } catch (e) {
    res.status(500).json({ error: 'failed' });
  }
}

export function removeAssign(req, res){
  const id = Number(req.params.id);
  deleteAssignment.run(id);
  try { broadcast('assignment_changed', { id, removed: true }); } catch {}
  res.json({ ok: true });
}

export function listTasks(req, res){
  if (req.user?.role === 'operator') return res.status(403).json({ error: 'Unauthorized' });
  try {
    const mine = String(req.query.mine||"") === '1';
    let uid = null;
    if (mine) uid = req.user?.id; else if (req.user?.role === 'admin' && req.query.user_id) uid = Number(req.query.user_id);
    if (!uid) uid = req.user?.id;
    const user = getUserById.get(uid);
    if (!user) return res.json([]);
    const assigns = listAssignmentsByUser.all(uid);

    // Batch fetch all TPM submissions (same as listAllAssignments for consistency)
    const allApprovedStmt = db.prepare(`
      SELECT s.* FROM submissions s
      JOIN forms f ON f.id = s.form_id
      WHERE f.type = 'tpm' AND s.approved = 1
    `);
    const allUnapprovedStmt = db.prepare(`
      SELECT s.* FROM submissions s
      JOIN forms f ON f.id = s.form_id
      WHERE f.type = 'tpm' AND (s.approved IS NULL OR s.approved = 0)
    `);
    const allApproved = allApprovedStmt.all();
    const allUnapproved = allUnapprovedStmt.all();

    const tasks = [];
    for (const a of assigns){
      const p = periodFor(a.schedule||"Monthly");
      const approved = allApproved.filter(s =>
        s.form_id === a.form_id &&
        s.machine_id === a.machine_id &&
        s.schedule === a.schedule &&
        new Date(s.submitted_at) >= p.start &&
        new Date(s.submitted_at) < p.end
      );
      const unapproved = allUnapproved.filter(s =>
        s.form_id === a.form_id &&
        s.machine_id === a.machine_id &&
        s.schedule === a.schedule &&
        new Date(s.submitted_at) >= p.start &&
        new Date(s.submitted_at) < p.end
      );
      const done = (approved.length || 0) > 0;
      const submitted = !done && ((unapproved.length || 0) > 0);
      const due = (a.target_date || p.endISO || '').slice(0,10);
      const today = toISODate(new Date());
      const late = !done && !submitted && due && today > due;
      tasks.push({
        id: `A${a.id}:${p.startISO}`,
        assignment_id: a.id,
        user_id: a.user_id,
        area: a.area,
        form_id: a.form_id,
        form_name: a.form_name,
        machine_id: a.machine_id,
        machine_name: a.machine_name,
        schedule: a.schedule,
        period_start: p.startISO,
        period_end: p.endISO,
        due_date: a.target_date || p.endISO,
        status: done ? 'done' : (submitted ? 'submitted' : (late ? 'late' : 'pending'))
      });
    }
    res.json(tasks);
  } catch (e) {
    res.status(500).json({ error: 'Failed to list tasks' });
  }
}

export function listTechnicians(req, res){
  try {
    const area = (req.query.area||'').toString().trim().toUpperCase();
    const all = usersRepo.listUsers.all();
    const rows = all.filter(u => u.role === 'teknisi' && (!area || String(u.area||'').toUpperCase() === area)).map(u => ({ id: u.id, username: u.username, area: u.area }));
    res.json(rows);
  } catch { res.json([]); }
}

export function approvalsList(req, res){
  if (req.user?.role !== 'admin' && req.user?.role !== 'supervisor') return res.status(403).json({ error: 'forbidden' });
  let rows = listPendingApprovals.all();
  if (req.user?.role === 'supervisor') {
    const userArea = req.user.area;
    rows = rows.filter(submission => {
      const machine = machinesRepo.getMachine.get(submission.machine_id);
      return machine && String(machine.area).toUpperCase() === String(userArea).toUpperCase();
    });
  }
  res.json(rows);
}

export async function pendingHandover(req, res){
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: 'invalid id' });
    const all = listAssignments.all();
    const a = all.find(x => Number(x.id) === id);
    if (!a) return res.status(404).json({ error: 'not found' });
    const isAdmin = req.user?.role === 'admin';
    if (!isAdmin && Number(req.user?.id) !== Number(a.user_id)) return res.status(403).json({ error: 'forbidden' });
    const allUsers = usersRepo.listUsers.all();

    const body = req.body || {};
    const wantedId = Number(body.user_id || body.new_user_id || 0);
    const handoverReason = body.handover_reason || null;
    let target = null;
    if (wantedId) {
      target = allUsers.find(u => Number(u.id) === wantedId && u.role === 'teknisi');
      if (!target) return res.status(400).json({ error: 'invalid technician' });
      // optional: enforce same area
      if (String(target.area||'').toUpperCase() !== String(a.area||'').toUpperCase()) {
        return res.status(400).json({ error: 'different area' });
      }
    } else {
      // fallback: next teknisi in same area
      const teknisi = allUsers.filter(u => u.role === 'teknisi' && String(u.area||'').toUpperCase() === String(a.area||'').toUpperCase()).sort((x,y)=>x.id-y.id);
      if (teknisi.length === 0) return res.status(400).json({ error: 'no teknisi in area' });
      const idx = Math.max(0, teknisi.findIndex(u => Number(u.id) === Number(a.user_id)));
      target = teknisi[(idx + 1) % teknisi.length];
    }

    updateAssignment.run(target.id, a.machine_id, a.form_id, String(a.schedule), a.active ? 1 : 0, a.target_date, 'belum selesai', dayjs().toISOString(), req.user.username, handoverReason, id);
    try { broadcast('assignment_changed', { id, user_id: target.id, handover: true }); } catch {}
    return res.json({ ok: true, new_user_id: target.id });
  } catch (e) {
    return res.status(500).json({ error: 'failed' });
  }
}

export function approvalsApprove(req, res){
  if (req.user?.role !== 'admin' && req.user?.role !== 'supervisor') return res.status(403).json({ error: 'forbidden' });
  const id = Number(req.params.id);
  const who = req.user?.username || 'admin';
  const at = dayjs().toISOString();
  try {
    // Get submission details first to check permissions
    const submissionStmt = db.prepare('SELECT form_id, machine_id, schedule FROM submissions WHERE id = ?');
    const submission = submissionStmt.get(id);
    if (!submission) return res.status(404).json({ error: 'submission not found' });

    // Check area permission for supervisors
    if (req.user?.role === 'supervisor') {
      const machine = machinesRepo.getMachine.get(submission.machine_id);
      if (!machine || String(machine.area).toUpperCase() !== String(req.user.area).toUpperCase()) {
        return res.status(403).json({ error: 'forbidden: no permission for this area' });
      }
    }

    // Approve the submission
    approveSubmission.run(who, at, id);
    
    // Broadcast with submission details
    try { broadcast('tpm_approved', { id, form_id: submission.form_id, machine_id: submission.machine_id, schedule: submission.schedule, approved_by: who, approved_at: at }); } catch {}
    res.json({ ok: true });
  } catch (e) {
    console.error('Error approving submission:', e);
    res.status(500).json({ error: 'failed' });
  }
}

