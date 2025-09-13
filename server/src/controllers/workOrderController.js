import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db from '../db.js';
import { insertWorkOrder, insertAttachment, listWorkOrdersByType, listWorkOrdersByStatus, listMySubmittedWorkOrders, listMyApprovedWorkOrders, getWorkOrderDetail, getAttachmentsByWO, getUpdatesByWO, approveWorkOrder, startWorkOrder, completeWorkOrder, insertUpdate } from '../repositories/workOrderRepo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_DIR = path.join(__dirname, '../../uploads/work_orders');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export async function create(req, res) {
  try {
    const { type, description } = req.body;
    const submitted_by = req.user?.username || '';
    const id = insertWorkOrder.run(type, description, submitted_by).lastInsertRowid;

    if (req.files && req.files.attachments) {
      const attachments = Array.isArray(req.files.attachments) ? req.files.attachments : [req.files.attachments];
      for (const file of attachments) {
        const filename = `${id}_${Date.now()}_${file.name}`;
        const filepath = path.join(UPLOAD_DIR, filename);
        fs.writeFileSync(filepath, file.data);
        insertAttachment.run(id, filename, file.name, file.mimetype, file.size);
      }
    }

    res.json({ ok: true, id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create work order' });
  }
}

export function listByType(req, res) {
  const type = req.params.type;
  const rows = listWorkOrdersByType.all(type);
  res.json({ data: rows });
}

export function listByStatus(req, res) {
  const status = req.params.status;
  const from = req.query.from;
  const to = req.query.to;
  let sql = `
    SELECT * FROM work_orders
    WHERE status = ?
  `;
  let params = [status];
  if (from) {
    sql += ` AND date(submitted_at) >= ?`;
    params.push(from);
  }
  if (to) {
    sql += ` AND date(submitted_at) <= ?`;
    params.push(to);
  }
  sql += ` ORDER BY submitted_at DESC`;
  const stmt = db.prepare(sql);
  const rows = stmt.all(...params);
  res.json({ data: rows });
}

export function listMySubmitted(req, res) {
  const submitted_by = req.user?.username || '';
  const rows = listMySubmittedWorkOrders.all(submitted_by);
  res.json({ data: rows });
}

export function listMyApproved(req, res) {
  const approved_by = req.user?.username || '';
  const rows = listMyApprovedWorkOrders.all(approved_by);
  res.json({ data: rows });
}

export function detail(req, res) {
  const id = Number(req.params.id);
  const wo = getWorkOrderDetail.get(id);
  if (!wo) return res.status(404).json({ error: 'Not found' });
  const attachments = getAttachmentsByWO.all(id);
  const updates = getUpdatesByWO.all(id);
  res.json({ ...wo, attachments, updates });
}

export function approve(req, res) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Unauthorized' });
  const id = Number(req.params.id);
  const approved_by = req.user?.username || '';
  const result = approveWorkOrder.run(approved_by, id);
  if (result.changes) {
    res.json({ ok: true });
  } else {
    res.status(400).json({ error: 'Cannot approve' });
  }
}

export function start(req, res) {
  if (req.user?.role !== 'teknisi') return res.status(403).json({ error: 'Unauthorized' });
  const id = Number(req.params.id);
  const result = startWorkOrder.run(id);
  if (result.changes) {
    insertUpdate.run(id, 'Started working on WO', req.user.username, 'in_progress', new Date().toISOString());
    res.json({ ok: true });
  } else {
    res.status(400).json({ error: 'Cannot start' });
  }
}

export function complete(req, res) {
  if (req.user?.role !== 'teknisi') return res.status(403).json({ error: 'Unauthorized' });
  const id = Number(req.params.id);
  const { update_text } = req.body;
  const result = completeWorkOrder.run(id);
  if (result.changes) {
    insertUpdate.run(id, update_text || 'WO completed', req.user.username, 'done', new Date().toISOString());
    res.json({ ok: true });
  } else {
    res.status(400).json({ error: 'Cannot complete' });
  }
}

export function addUpdate(req, res) {
  if (req.user?.role !== 'teknisi') return res.status(403).json({ error: 'Unauthorized' });
  const id = Number(req.params.id);
  const { update_text, status_update } = req.body;
  const updated_by = req.user?.username || '';
  insertUpdate.run(id, update_text, updated_by, status_update, new Date().toISOString());
  res.json({ ok: true });
}