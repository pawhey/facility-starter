import db from '../db.js';

export const insertWorkOrder = db.prepare(`
  INSERT INTO work_orders (type, description, submitted_by)
  VALUES (?, ?, ?)
`);

export const insertAttachment = db.prepare(`
  INSERT INTO work_order_attachments (work_order_id, filename, original_name, mime_type, size)
  VALUES (?, ?, ?, ?, ?)
`);

export const listWorkOrdersByType = db.prepare(`
  SELECT * FROM work_orders
  WHERE type = ?
  ORDER BY submitted_at DESC
`);

export const listWorkOrdersByStatus = db.prepare(`
  SELECT * FROM work_orders
  WHERE status = ?
  ORDER BY submitted_at DESC
`);

export const listMySubmittedWorkOrders = db.prepare(`
  SELECT * FROM work_orders
  WHERE submitted_by = ?
  ORDER BY submitted_at DESC
`);

export const listMyApprovedWorkOrders = db.prepare(`
  SELECT * FROM work_orders
  WHERE approved_by = ?
  ORDER BY submitted_at DESC
`);

export const getWorkOrderDetail = db.prepare(`
  SELECT 
    wo.id, wo.type, wo.description, wo.status, 
    wo.submitted_at, wo.submitted_by, 
    wo.approved_at, wo.approved_by, wo.created_at
  FROM work_orders wo
  WHERE wo.id = ?
`);

export const getAttachmentsByWO = db.prepare(`
  SELECT * FROM work_order_attachments
  WHERE work_order_id = ?
  ORDER BY uploaded_at ASC
`);

export const getUpdatesByWO = db.prepare(`
  SELECT * FROM work_order_updates
  WHERE work_order_id = ?
  ORDER BY updated_at ASC
`);

export const approveWorkOrder = db.prepare(`
  UPDATE work_orders 
  SET status = 'approved', approved_by = ?, approved_at = datetime('now')
  WHERE id = ? AND status = 'submitted'
`);

export const startWorkOrder = db.prepare(`
  UPDATE work_orders 
  SET status = 'in_progress'
  WHERE id = ? AND status = 'approved'
`);

export const completeWorkOrder = db.prepare(`
  UPDATE work_orders 
  SET status = 'done'
  WHERE id = ? AND status = 'in_progress'
`);

export const insertUpdate = db.prepare(`
  INSERT INTO work_order_updates (work_order_id, update_text, updated_by, status_update, updated_at)
  VALUES (?, ?, ?, ?, ?)
`);