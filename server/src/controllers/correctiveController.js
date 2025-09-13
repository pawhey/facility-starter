import dayjs from 'dayjs';
import { z } from 'zod';
import db from '../db.js';
import { insertCorrective, insertItem, listRange, getDetail, deleteItemsByCorrective, deleteCorrective, listDistinctPlaces, listDistinctMachines, listDistinctMachinesByPlace, listDistinctEquipment, listDistinctEquipmentByPlace, listDistinctEquipmentByPlaceMachine, countItemsByUserDate, findCorrectiveByDateUserPlace, findCorrectiveByDateUser, getMaxIdxByCorrective, updateCorrectivePhone, listCorrectiveByDateUser, listItemsByCorrective, markItemDone, approveItem, rejectItem } from '../repositories/correctiveRepo.js';
import { buildCorrectiveWorkbook } from '../services/correctiveExcelService.js';
import { broadcast } from '../services/events.js';
import { sendNotification } from '../services/notificationService.js';
import { listUsers } from '../repositories/usersRepo.js';

const ItemSchema = z.object({
  machine: z.string().optional().default(''),
  equipment: z.string().optional().default(''),
  problem: z.string().optional().default(''),
  action: z.string().optional().default(''),
  time_start: z.string().optional().default(''),
  time_end: z.string().optional().default(''),
  pending_note: z.string().optional().default(''),
  status: z.boolean().optional().default(false)
});

const CreateSchema = z.object({
  date: z.string().min(8),
  place: z.string().optional().default(''),
  phone: z.string().optional().default(''),
  items: z.array(ItemSchema).min(1)
});

export function create(req, res){
  if (req.user?.role === 'operator') return res.status(403).json({ error: 'Unauthorized' });
  const parsed = CreateSchema.safeParse(req.body||{});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { date, place, phone, items } = parsed.data;
  const created_at = dayjs().toISOString();
  const created_by = req.user?.username || '';
  // try append to existing record of same user+date (regardless of place)
  try {
    let existing = findCorrectiveByDateUser.get(date, created_by);
    if (existing && existing.id) {
      const id = existing.id;
      if (phone && String(phone).trim() !== '') {
        try { updateCorrectivePhone.run(phone, id); } catch {}
      }
      const row = getMaxIdxByCorrective.get(id) || { max_idx: 0 };
      const start = Number(row.max_idx || 0);
      items.forEach((it, idx) => insertItem.run(id, start + idx + 1, it.machine, it.equipment, it.problem, it.action, it.time_start, it.time_end, it.status?1:0, it.pending_note || ''));
      // consolidation: move any other same-day records into this one
      try {
        const recs = listCorrectiveByDateUser.all(date, created_by) || [];
        for (const r of recs){
          if (r.id === id) continue;
          const itemsToMove = listItemsByCorrective.all(r.id) || [];
          let curMax = (getMaxIdxByCorrective.get(id)?.max_idx || 0);
          for (const it of itemsToMove){
            insertItem.run(id, ++curMax, it.machine, it.equipment, it.problem, it.action, it.time_start, it.time_end, it.status?1:0, it.pending_note || '');
          }
          try { deleteItemsByCorrective.run(r.id); } catch {}
          try { deleteCorrective.run(r.id); } catch {}
        }
      } catch {}
      return res.json({ ok: true, id, appended: true, start_index: start + 1, consolidated: true });
    }
  } catch (e) {
    console.error(e);
  }
  const id = insertCorrective.run(created_at, date, place, phone, created_by).lastInsertRowid;
  items.forEach((it, idx) => insertItem.run(id, idx+1, it.machine, it.equipment, it.problem, it.action, it.time_start, it.time_end, it.status?1:0, it.pending_note || ''));
  res.json({ ok: true, id, appended: false, start_index: 1 });
}

function buildText({ place, date, items, created_by }, startIndex = 1){
  const lines = [];
  lines.push(`Update ${place || '-'} ${date}`);
  if (created_by) lines.push(`PIC: ${created_by}`);
  for (const [i, it] of items.entries()){
    const n = (startIndex - 1) + i + 1;
    const marker = it.approval_status === 'approved' ? '✔' : '❌';
    lines.push(`${n}. ${marker} Machine : ${it.machine || '-'}`);
    lines.push(`Equipment : ${it.equipment || '-'}`);
    lines.push(`Problem : ${it.problem || '-'}`);
    lines.push(`Action : ${it.action || '-'}`);
    const t = `${it.time_start || '-'} - ${it.time_end || '-'}`;
    lines.push(`Time : ${t}`);
    if (it.approval_status === 'pending') lines.push(`Status : Pending Approval`);
    if (it.approval_status === 'rejected' && it.approval_note) lines.push(`Rejected : ${it.approval_note}`);
    if (i < items.length - 1) lines.push('');
  }
  return lines.join('\n');
}

export function list(req, res){
  if (req.user?.role === 'operator') return res.status(403).json({ error: 'Unauthorized' });
  const from = req.query.from || dayjs().format('YYYY-MM-DD');
  const to = req.query.to || from;
  const rows = listRange.all(from, to);
  const map = new Map();
  const statusFilter = (req.query.status||'').toString().toLowerCase(); // 'done' | 'undone' | ''
  const placeFilter = (req.query.place||'').toString().toLowerCase();
  for (const r of rows){
    if (!map.has(r.id)) map.set(r.id, { id: r.id, created_at: r.created_at, date: r.date, place: r.place, phone: r.phone, created_by: r.created_by, items: [] });
    if (r.idx != null) map.get(r.id).items.push({ id: r.item_id, idx: r.idx, machine: r.machine, equipment: r.equipment, problem: r.problem, action: r.action, time_start: r.time_start, time_end: r.time_end, status: !!r.status, pending_note: r.pending_note, done_by: r.done_by, done_at: r.done_at, approval_status: r.approval_status });
  }
  const allData = Array.from(map.values());
  // compute continuous numbering per user per date across the day
  const byTimeAsc = [...allData].sort((a,b) => new Date(a.created_at) - new Date(b.created_at));
  const startIndexMap = new Map();
  const counters = new Map(); // key: user|date -> count
  for (const rec of byTimeAsc){
    const key = `${rec.created_by||''}|${rec.date||''}`;
    const prev = counters.get(key) || 0;
    startIndexMap.set(rec.id, prev + 1);
    counters.set(key, prev + (rec.items?.length || 0));
  }
  let data = allData;
  if (placeFilter) data = data.filter(x => (x.place||'').toLowerCase().includes(placeFilter));
  if (statusFilter === 'done') data = data.filter(x => (x.items||[]).length>0 && x.items.every(it => it.approval_status === 'approved'));
  if (statusFilter === 'undone') data = data.filter(x => (x.items||[]).some(it => it.approval_status !== 'approved'));
  data = data.map(x => ({ ...x, text: buildText(x, startIndexMap.get(x.id) || 1) }));
  res.json({ from, to, data });
}

export function detail(req, res){
  if (req.user?.role === 'operator') return res.status(403).json({ error: 'Unauthorized' });
  const id = Number(req.params.id);
  const rows = getDetail.all(id);
  if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
  const base = { id, created_at: rows[0].created_at, date: rows[0].date, place: rows[0].place, phone: rows[0].phone, created_by: rows[0].created_by, items: [] };
  rows.forEach(r => base.items.push({ idx: r.idx, machine: r.machine, equipment: r.equipment, problem: r.problem, action: r.action, time_start: r.time_start, time_end: r.time_end, status: !!r.status, pending_note: r.pending_note }));
  res.json({ ...base, text: buildText(base) });
}

export function textExport(req, res){
  const from = req.query.from || dayjs().format('YYYY-MM-DD');
  const to = req.query.to || from;
  const rows = listRange.all(from, to);
  const grouped = new Map();
  for (const r of rows){
    if (!grouped.has(r.id)) grouped.set(r.id, { id: r.id, created_at: r.created_at, date: r.date, place: r.place, created_by: r.created_by, items: [] });
    grouped.get(r.id).items.push({ machine: r.machine, equipment: r.equipment, problem: r.problem, action: r.action, time_start: r.time_start, time_end: r.time_end, status: !!r.status, pending_note: r.pending_note });
  }
  const recs = Array.from(grouped.values());
  const byTimeAsc = [...recs].sort((a,b) => new Date(a.created_at) - new Date(b.created_at));
  const counters = new Map();
  const parts = [];
  for (const rec of byTimeAsc){
    const key = `${rec.created_by||''}|${rec.date||''}`;
    const prev = counters.get(key) || 0;
    parts.push(buildText(rec, prev + 1));
    counters.set(key, prev + (rec.items?.length || 0));
  }
  const txt = parts.join('\n\n');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(txt);
}

export function remove(req, res){
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
  const id = Number(req.params.id);
  deleteItemsByCorrective.run(id);
  deleteCorrective.run(id);
  res.json({ ok: true });
}

export async function exportXlsx(req, res){
  const from = req.query.from || dayjs().format('YYYY-MM-DD');
  const to = req.query.to || from;
  const rows = listRange.all(from, to);
  const map = new Map();
  for (const r of rows){
    if (!map.has(r.id)) map.set(r.id, { id: r.id, created_at: r.created_at, date: r.date, place: r.place, phone: r.phone, created_by: r.created_by, items: [] });
    if (r.idx != null) map.get(r.id).items.push({ id: r.item_id, idx: r.idx, machine: r.machine, equipment: r.equipment, problem: r.problem, action: r.action, time_start: r.time_start, time_end: r.time_end, status: !!r.status, pending_note: r.pending_note, done_by: r.done_by, done_at: r.done_at, approval_status: r.approval_status, approved_by: r.approved_by, approved_at: r.approved_at, approval_note: r.approval_note });
  }
  let data = Array.from(map.values());
  const statusFilter = (req.query.status||'').toString().toLowerCase();
  const placeFilter = (req.query.place||'').toString().toLowerCase();
  if (placeFilter) data = data.filter(x => (x.place||'').toLowerCase().includes(placeFilter));
  if (statusFilter === 'done') data = data.filter(x => (x.items||[]).length>0 && x.items.every(it => it.approval_status === 'approved'));
  if (statusFilter === 'undone') data = data.filter(x => (x.items||[]).some(it => it.approval_status !== 'approved'));

  const wb = await buildCorrectiveWorkbook({ periodFrom: from, periodTo: to, rows: data });
  const buf = await wb.xlsx.writeBuffer();
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="corrective_${dayjs(from).format('YYYYMMDD')}-${dayjs(to).format('YYYYMMDD')}.xlsx"`);
  res.send(Buffer.from(buf));
}

export function places(req, res){
  res.json(listDistinctPlaces.all().map(r=>r.v));
}

export function machines(req, res){
  const place = (req.query.place || '').toString();
  const rows = place ? listDistinctMachinesByPlace.all(place) : listDistinctMachines.all();
  res.json(rows.map(r=>r.v));
}

export function equipment(req, res){
  const place = (req.query.place || '').toString();
  const machine = (req.query.machine || '').toString();
  let rows;
  if (place && machine) rows = listDistinctEquipmentByPlaceMachine.all(place, machine);
  else if (place) rows = listDistinctEquipmentByPlace.all(place);
  else rows = listDistinctEquipment.all();
  res.json(rows.map(r=>r.v));
}

export function nextIndex(req, res){
  const date = (req.query.date || dayjs().format('YYYY-MM-DD')).toString();
  const user = req.user?.username || '';
  try {
    const row = countItemsByUserDate.get(date, user) || { c: 0 };
    const start = (row?.c || 0) + 1;
    res.json({ start });
  } catch (e) { res.status(500).json({ error: 'failed' }); }
}

export function setItemDone(req, res){
  if (req.user?.role === 'operator') return res.status(403).json({ error: 'Unauthorized' });
  const id = Number(req.params.id);
  const { action='', time_start='', time_end='' } = req.body || {};
  const who = req.user?.username || '';
  const at = dayjs().toISOString();
  try {
    // Check current approval status
    const currentItem = db.prepare(`SELECT approval_status FROM corrective_items WHERE id = ?`).get(id);
    if (!currentItem) return res.status(404).json({ error: 'Item not found' });
    if (currentItem.approval_status === 'approved') {
      return res.json({ ok: true, message: 'Item already approved' });
    }

    // Mark the item as done (pending approval)
    markItemDone.run(action||null, time_start||null, time_end||null, who, at, id);

    // Update the PIC (created_by) of the corrective record to the user who completed it
    const correctiveId = db.prepare(`SELECT corrective_id FROM corrective_items WHERE id = ?`).get(id)?.corrective_id;
    if (correctiveId) {
      db.prepare(`UPDATE corrective SET created_by = ? WHERE id = ?`).run(who, correctiveId);
    }

    // Audit trail
    broadcast('corrective_item_done', { itemId: id, user: who, correctiveId });

    // Notifications to supervisors/admins
    const corrective = db.prepare(`SELECT * FROM corrective WHERE id = ?`).get(correctiveId);
    const item = db.prepare(`SELECT * FROM corrective_items WHERE id = ?`).get(id);
    const supervisors = listUsers.all().filter(u => ['admin', 'supervisor'].includes(u.role));
    for (const sup of supervisors) {
      sendNotification({
        email: sup.email, // assuming users have email
        phone: sup.phone, // assuming users have phone
        subject: 'Corrective Action Pending Approval',
        message: `Corrective item ${item.machine || ''} ${item.problem || ''} is pending approval.`
      });
    }

    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: 'failed' }); }
}

// === CLAIM PENDING ITEM OLEH USER YANG LOGIN ===
export function claimItem(req, res) {
  if (req.user?.role === 'operator') return res.status(403).json({ error: 'Unauthorized' });
  const id = Number(req.params.id);
  // Ambil user dari auth (kalau ada), atau dari body
  const user =
    (req.user && (req.user.username || req.user.name || req.user.email)) ||
    (req.body && (req.body.username || req.body.user)) ||
    '';

  if (!id || !user) return res.status(400).send('bad id/username');

  const item = db.prepare(`SELECT claimed_by FROM corrective_items WHERE id = ?`).get(id);
  if (!item) return res.status(404).send('not found');
  if (item.claimed_by?.toLowerCase() === req.user.username.toLowerCase()) return res.json({message: 'Already claimed'});

  const r = db.prepare(`
      UPDATE corrective_items
         SET claimed_by = ?, claimed_at = ?
       WHERE id = ?
         AND claimed_by IS NULL
    `).run(user, dayjs().toISOString(), id);

  if (!r.changes) return res.status(404).send('not found or already done');
  return res.json({ ok: true });
}


// === LIST PENDING SAYA: tampilkan yang belum selesai
//     dan HANYA yang belum di-claim SIAPAPUN atau sudah di-claim oleh user ini.
//     Untuk teknisi, filter berdasarkan area mereka.
export function listPendingMine(req, res) {
  if (req.user?.role === 'operator') return res.status(403).json({ error: 'Unauthorized' });
  const from = String(req.query.from || '');
  const to = String(req.query.to || '');
  const place = (req.query.place || '').trim();

  const user =
    (req.user && (req.user.username || req.user.name || req.user.email)) ||
    String(req.query.user || '').trim();

  console.log('listPendingMine called with:', { from, to, place, user });

  if (!from || !to || !user) return res.status(400).send('param from,to,user wajib');

  // Jika user adalah teknisi dan memiliki area, filter berdasarkan area tersebut
  let areaFilter = '';
  if (req.user?.role === 'teknisi' && req.user?.area) {
    areaFilter = 'AND c.place = @userArea';
  }

  const rows = db.prepare(`
    SELECT
      c.id               AS rec_id,
      c.place            AS place,
      c.date             AS date,
      c.created_by       AS created_by,
      ci.id              AS item_id,
      ci.idx             AS idx,
      ci.machine         AS machine,
      ci.equipment       AS equipment,
      ci.problem         AS problem,
      ci.status          AS status,
      ci.claimed_by      AS claimed_by,
      ci.approval_status AS approval_status
    FROM corrective c
    JOIN corrective_items ci ON ci.corrective_id = c.id
    WHERE c.date BETWEEN @from AND @to
      AND ci.approval_status = 'pending'
      AND (ci.claimed_by IS NULL OR ci.claimed_by = @user)
      ${place ? 'AND c.place = @place' : ''}
      ${areaFilter}
    ORDER BY c.date DESC, ci.idx ASC
  `).all({
    from,
    to,
    place: place || null,
    user,
    userArea: req.user?.area || null
  });

  console.log('listPendingMine rows count:', rows.length);

  // bentuk data seperti sebelumnya: per record, ada items[]
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.rec_id)) {
      map.set(r.rec_id, {
        id: r.rec_id,
        place: r.place,
        date: r.date,
        created_by: r.created_by,
        items: []
      });
    }
    map.get(r.rec_id).items.push({
      id: r.item_id,
      idx: r.idx,
      machine: r.machine,
      equipment: r.equipment,
      problem: r.problem,
      status: r.status,
      claimed_by: r.claimed_by,
      approval_status: r.approval_status
    });
  }
  const data = Array.from(map.values());
  return res.json({ data });
}

export function approveItem(req, res){
  if (!['admin', 'supervisor'].includes(req.user?.role)) return res.status(403).json({ error: 'Unauthorized' });
  const id = Number(req.params.id);
  const { approval_note='' } = req.body || {};
  const who = req.user?.username || '';
  const at = dayjs().toISOString();
  try {
    const result = approveItem.run(who, at, approval_note||null, id);
    if (result.changes === 0) return res.status(404).json({ error: 'Item not found or not pending' });

    // Audit trail
    broadcast('corrective_item_approved', { itemId: id, user: who, note: approval_note });

    // Notify the creator
    const correctiveId = db.prepare(`SELECT corrective_id FROM corrective_items WHERE id = ?`).get(id)?.corrective_id;
    const corrective = db.prepare(`SELECT created_by FROM corrective WHERE id = ?`).get(correctiveId);
    const creator = listUsers.all().find(u => u.username === corrective.created_by);
    if (creator) {
      sendNotification({
        email: creator.email,
        phone: creator.phone,
        subject: 'Corrective Action Approved',
        message: `Your corrective item has been approved.`
      });
    }

    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: 'failed' }); }
}

export function rejectItem(req, res){
  if (!['admin', 'supervisor'].includes(req.user?.role)) return res.status(403).json({ error: 'Unauthorized' });
  const id = Number(req.params.id);
  const { approval_note='' } = req.body || {};
  const who = req.user?.username || '';
  const at = dayjs().toISOString();
  try {
    const result = rejectItem.run(who, at, approval_note||null, id);
    if (result.changes === 0) return res.status(404).json({ error: 'Item not found or not pending' });

    // Audit trail
    broadcast('corrective_item_rejected', { itemId: id, user: who, note: approval_note });

    // Notify the creator
    const correctiveId = db.prepare(`SELECT corrective_id FROM corrective_items WHERE id = ?`).get(id)?.corrective_id;
    const corrective = db.prepare(`SELECT created_by FROM corrective WHERE id = ?`).get(correctiveId);
    const creator = listUsers.all().find(u => u.username === corrective.created_by);
    if (creator) {
      sendNotification({
        email: creator.email,
        phone: creator.phone,
        subject: 'Corrective Action Rejected',
        message: `Your corrective item has been rejected. Note: ${approval_note}`
      });
    }

    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: 'failed' }); }
}
