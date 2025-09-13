import db from '../db.js';

// Add columns to table if not exist
try {
  db.prepare(`ALTER TABLE tpm_assignments ADD COLUMN target_date TEXT`).run();
} catch (e) {}
try {
  db.prepare(`ALTER TABLE tpm_assignments ADD COLUMN status TEXT DEFAULT 'belum selesai'`).run();
} catch (e) {}
try {
  db.prepare(`ALTER TABLE tpm_assignments ADD COLUMN handed_over_at TEXT`).run();
} catch (e) {}
try {
  db.prepare(`ALTER TABLE tpm_assignments ADD COLUMN handed_over_by TEXT`).run();
} catch (e) {}
try {
  db.prepare(`ALTER TABLE tpm_assignments ADD COLUMN handover_reason TEXT`).run();
} catch (e) {}

export const listAssignments = db.prepare(`
  SELECT a.*, u.username, m.name AS machine_name, m.area, f.name AS form_name, f.schedule_options
  FROM tpm_assignments a
  JOIN users u ON u.id = a.user_id
  JOIN machines m ON m.id = a.machine_id
  JOIN forms f ON f.id = a.form_id
  WHERE a.active=1
  ORDER BY a.id DESC
`);

export const listAssignmentsByUser = db.prepare(`
  SELECT a.*, u.username, m.name AS machine_name, m.area, f.name AS form_name, f.schedule_options
  FROM tpm_assignments a
  JOIN users u ON u.id = a.user_id
  JOIN machines m ON m.id = a.machine_id
  JOIN forms f ON f.id = a.form_id
  WHERE a.active=1 AND a.user_id=?
  ORDER BY m.area, m.name
`);

export const createAssignment = db.prepare(`
  INSERT INTO tpm_assignments(user_id, machine_id, form_id, schedule, target_date) VALUES (?,?,?,?,?)
`);

export const updateAssignment = db.prepare(`
  UPDATE tpm_assignments SET user_id=?, machine_id=?, form_id=?, schedule=?, active=?, target_date=?, status=?, handed_over_at=?, handed_over_by=?, handover_reason=? WHERE id=?
`);

export const deleteAssignment = db.prepare(`DELETE FROM tpm_assignments WHERE id=?`);

export const getUserById = db.prepare(`SELECT id, username, role, area FROM users WHERE id=?`);
export const listSubmissionsApprovedInRange = db.prepare(`
  SELECT s.* FROM submissions s
  JOIN users u ON u.username = s.submitted_by AND u.role = 'teknisi'
  WHERE s.form_id=? AND s.machine_id=? AND s.schedule=? AND s.submitted_at >= ? AND s.submitted_at < ? AND s.approved=1
`);

export const listSubmissionsUnapprovedInRange = db.prepare(`
  SELECT s.* FROM submissions s
  JOIN users u ON u.username = s.submitted_by AND u.role = 'teknisi'
  WHERE s.form_id=? AND s.machine_id=? AND s.schedule=? AND s.submitted_at >= ? AND s.submitted_at < ? AND (s.approved IS NULL OR s.approved=0)
`);

export const listPendingApprovals = db.prepare(`
  SELECT s.id, s.form_id, s.machine_id, s.submitted_at, s.submitted_by, s.schedule,
         f.name AS form_name, m.name AS machine_name, m.area
  FROM submissions s
  JOIN users u ON u.username = s.submitted_by AND u.role != 'admin'
  JOIN forms f ON f.id = s.form_id AND f.type='tpm'
  LEFT JOIN machines m ON m.id = s.machine_id
  WHERE (s.approved IS NULL OR s.approved = 0)
  ORDER BY s.submitted_at DESC
`);

export const approveSubmission = db.prepare(`
  UPDATE submissions SET approved=1, approved_by=?, approved_at=? WHERE id=?
`);
