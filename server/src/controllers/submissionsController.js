import dayjs from 'dayjs';
import { getForm, listFieldsActive } from '../repositories/formsRepo.js';
import { insertSubmission, insertValue, getSubmissionRows, getSubmissionRowsApprovedOnly, getSubmissionDetail, updateSubmissionMeta, deleteValuesBySubmission, deleteSubmission } from '../repositories/submissionsRepo.js';
import { broadcast } from '../services/events.js';
import { getMachine } from '../repositories/machinesRepo.js';

export function submitValues(req, res) {
  if (!req.user) return res.status(403).json({ error: 'Unauthorized' });
  const formId = Number(req.params.id);
  const form = getForm.get(formId);
  if (!form) return res.status(404).json({ error: 'Form not found' });

  const fields = listFieldsActive.all(formId);
  const mapKeyToField = Object.fromEntries(fields.map(x => [x.field_key, x]));
  let { submitted_by = '', note = '', values = {}, schedule = '', machine_id = null, submitted_at: submitted_at_override = null, date: date_override = null } = req.body || {};
  // validate schedule optional
  const allowedSchedules = ['Weekly','Monthly','Quarterly','Semi Annually','Annually'];
  if (schedule && !allowedSchedules.includes(String(schedule))) return res.status(400).json({ error: 'Invalid schedule' });
  // validate machine if provided
  if (machine_id != null) {
    const mid = Number(machine_id);
    if (!Number.isFinite(mid) || mid <= 0) return res.status(400).json({ error: 'Invalid machine_id' });
    const m = getMachine.get(mid);
    if (!m) return res.status(400).json({ error: 'Machine not found' });
    machine_id = mid;
  }
  if ((!submitted_by || submitted_by.trim()==='') && req.user?.username) submitted_by = req.user.username;
  let submittedAt = dayjs().toISOString();
  // allow override date (YYYY-MM-DD) or explicit submitted_at ISO when provided
  try {
    if (date_override) {
      const d = dayjs(String(date_override));
      if (d.isValid()) submittedAt = d.startOf('day').toISOString();
    } else if (submitted_at_override) {
      const d = dayjs(String(submitted_at_override));
      if (d.isValid()) submittedAt = d.toISOString();
    }
  } catch {}

  const subId = insertSubmission.run(formId, submittedAt, submitted_by, note, schedule || null, machine_id ?? null).lastInsertRowid;
  for (const [k, raw] of Object.entries(values)) {
    const fld = mapKeyToField[k];
    if (!fld) continue;
    let val;
    if (fld.type === 'boolean') val = raw ? 'true' : 'false';
    else if (raw === undefined || raw === null) val = null;
    else if (typeof raw === 'object') val = JSON.stringify(raw);
    else val = String(raw);
    insertValue.run(subId, fld.id, val);
  }
  try { broadcast('submission_created', { id: subId, form_id: formId, submitted_at: submittedAt, schedule: schedule || '', machine_id: machine_id ?? null }); } catch {}
  res.json({ ok: true, submission: { id: subId, submitted_at: submittedAt } });
}

export function listSubmissions(req, res) {
  const formId = Number(req.params.id);
  const form = getForm.get(formId);
  if (!form) return res.status(404).json({ error: 'Form not found' });

  const from = req.query.from ? dayjs(req.query.from).startOf('day') : dayjs().startOf('day');
  const to = req.query.to ? dayjs(req.query.to).endOf('day') : dayjs().endOf('day');

  const rowsStmt = form.type === 'tpm' ? getSubmissionRowsApprovedOnly : getSubmissionRows;
  const rows = rowsStmt.all(formId, from.toISOString(), to.add(1, 'day').startOf('day').toISOString());
  const grouped = {};
  for (const r of rows) {
    if (!grouped[r.id]) grouped[r.id] = { id: r.id, submitted_at: r.submitted_at, submitted_by: r.submitted_by, note: r.note, schedule: r.schedule || '', machine_id: r.machine_id || null, machine_name: r.machine_name || null, machine_area: r.machine_area || null, values: {} };
    let v = r.value;
    if (r.type === 'boolean') v = v === 'true';
    else if (r.type === 'number') v = v == null ? null : Number(v);
    grouped[r.id].values[r.field_key] = { label: r.label, value: v, unit: r.unit, min: r.min, max: r.max };
  }

  res.json({ from: from.toISOString(), to: to.toISOString(), data: Object.values(grouped) });
}

export function getSubmission(req, res){
  const formId = Number(req.params.id);
  const subId = Number(req.params.sid);
  const form = getForm.get(formId);
  if (!form) return res.status(404).json({ error: 'Form not found' });
  const rows = getSubmissionDetail.all(subId, formId);
  if (rows.length === 0) return res.status(404).json({ error: 'Submission not found' });
  const base = { id: rows[0].id, form_id: rows[0].form_id, submitted_at: rows[0].submitted_at, submitted_by: rows[0].submitted_by, note: rows[0].note, schedule: rows[0].schedule || '', machine_id: rows[0].machine_id || null, values: {} };
  for (const r of rows) {
    if (!r.field_key) continue;
    let v = r.value;
    if (r.type === 'boolean') v = v === 'true';
    else if (r.type === 'number') v = v == null ? null : Number(v);
    base.values[r.field_key] = v;
  }
  res.json(base);
}

export function updateSubmission(req, res){
  const formId = Number(req.params.id);
  const subId = Number(req.params.sid);
  const form = getForm.get(formId);
  if (!form) return res.status(404).json({ error: 'Form not found' });
  const body = req.body || {};
  const submitted_by = body.submitted_by ?? '';
  const note = body.note ?? '';
  const schedule = body.schedule ?? '';
  const values = body.values || {};
  updateSubmissionMeta.run(submitted_by, note, schedule || null, subId, formId);
  deleteValuesBySubmission.run(subId);
  const fields = listFieldsActive.all(formId);
  const mapKeyToField = Object.fromEntries(fields.map(x => [x.field_key, x]));
  for (const [k, raw] of Object.entries(values)) {
    const fld = mapKeyToField[k];
    if (!fld) continue;
    let val;
    if (fld.type === 'boolean') val = raw ? 'true' : 'false';
    else if (raw === undefined || raw === null) val = null;
    else if (typeof raw === 'object') val = JSON.stringify(raw);
    else val = String(raw);
    insertValue.run(subId, fld.id, val);
  }
  try { broadcast('submission_updated', { id: subId, form_id: formId }); } catch {}
  res.json({ ok: true });
}

export function removeSubmission(req, res){
  const formId = Number(req.params.id);
  const subId = Number(req.params.sid);
  const form = getForm.get(formId);
  if (!form) return res.status(404).json({ error: 'Form not found' });
  deleteValuesBySubmission.run(subId);
  deleteSubmission.run(subId, formId);
  try { broadcast('submission_deleted', { id: subId, form_id: formId }); } catch {}
  res.json({ ok: true });
}
