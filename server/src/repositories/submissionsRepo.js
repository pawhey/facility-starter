import db from '../db.js';

export const insertSubmission = db.prepare(
  `INSERT INTO submissions(form_id, submitted_at, submitted_by, note, schedule, machine_id, approved) VALUES (?, ?, ?, ?, ?, ?, 0)`
);

export const insertValue = db.prepare(
  `INSERT INTO values_map(submission_id, field_id, value) VALUES (?, ?, ?)`
);

export const getSubmissionRows = db.prepare(
  `SELECT s.id, s.submitted_at, s.submitted_by, s.note, s.schedule, s.machine_id,
          m.name as machine_name, m.area as machine_area,
          f.field_key, f.label, f.type, f.unit, f.min, f.max,
          vm.value
   FROM submissions s
   LEFT JOIN machines m ON m.id = s.machine_id
   JOIN values_map vm ON vm.submission_id = s.id
   JOIN fields f ON f.id = vm.field_id
   WHERE s.form_id = ? AND s.submitted_at >= ? AND s.submitted_at < ?
   ORDER BY s.submitted_at DESC, f.order_index ASC`
);

export const getSubmissionRowsApprovedOnly = db.prepare(
  `SELECT s.id, s.submitted_at, s.submitted_by, s.note, s.schedule, s.machine_id,
          m.name as machine_name, m.area as machine_area,
          f.field_key, f.label, f.type, f.unit, f.min, f.max,
          vm.value
   FROM submissions s
   LEFT JOIN machines m ON m.id = s.machine_id
   JOIN values_map vm ON vm.submission_id = s.id
   JOIN fields f ON f.id = vm.field_id
   WHERE s.form_id = ? AND s.submitted_at >= ? AND s.submitted_at < ? AND s.approved=1
   ORDER BY s.submitted_at DESC, f.order_index ASC`
);

export const getSubmissionRowsWithStatus = db.prepare(
  `SELECT s.id, s.submitted_at, s.submitted_by, s.note, s.schedule, s.machine_id, s.approved,
          m.name as machine_name, m.area as machine_area,
          f.field_key, f.label, f.type, f.unit, f.min, f.max,
          vm.value
   FROM submissions s
   LEFT JOIN machines m ON m.id = s.machine_id
   JOIN values_map vm ON vm.submission_id = s.id
   JOIN fields f ON f.id = vm.field_id
   WHERE s.form_id = ? AND s.submitted_at >= ? AND s.submitted_at < ?
   ORDER BY s.submitted_at DESC, f.order_index ASC`
);

export const getSubmissionDetail = db.prepare(
  `SELECT s.id, s.form_id, s.submitted_at, s.submitted_by, s.note, s.schedule, s.machine_id,
          f.field_key, f.label, f.type, f.unit, f.min, f.max, vm.value
   FROM submissions s
   LEFT JOIN values_map vm ON vm.submission_id = s.id
   LEFT JOIN fields f ON f.id = vm.field_id
   WHERE s.id = ? AND s.form_id = ?
   ORDER BY f.order_index ASC`
);

export const updateSubmissionMeta = db.prepare(
  `UPDATE submissions SET submitted_by=?, note=?, schedule=? WHERE id=? AND form_id=?`
);

export const deleteValuesBySubmission = db.prepare(
  `DELETE FROM values_map WHERE submission_id=?`
);

export const deleteSubmission = db.prepare(
  `DELETE FROM submissions WHERE id=? AND form_id=?`
);
