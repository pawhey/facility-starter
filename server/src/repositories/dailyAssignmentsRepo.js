import db from '../db.js';

// List all daily assignments for a given date
export const listDailyAssignments = db.prepare(`
  SELECT da.*, u.username, m.name AS machine_name, m.area, f.name AS form_name
  FROM daily_assignments da
  JOIN machines m ON m.id = da.machine_id
  JOIN forms f ON f.id = da.form_id
  LEFT JOIN users u ON u.id = da.user_id
  WHERE da.date = ?
  ORDER BY da.machine_id, da.form_id
`);

// List daily assignments for a specific user and date
export const listDailyAssignmentsByUser = db.prepare(`
  SELECT da.*, u.username, m.name AS machine_name, m.area, f.name AS form_name
  FROM daily_assignments da
  JOIN machines m ON m.id = da.machine_id
  JOIN forms f ON f.id = da.form_id
  LEFT JOIN users u ON u.id = da.user_id
  WHERE da.date = ? AND (da.user_id = ? OR da.user_id IS NULL)
  ORDER BY da.machine_id, da.form_id
`);

// Get available (unassigned) daily assignments for a user and date
export const listAvailableDailyAssignments = db.prepare(`
  SELECT da.*, m.name AS machine_name, m.area, f.name AS form_name
  FROM daily_assignments da
  JOIN machines m ON m.id = da.machine_id
  JOIN forms f ON f.id = da.form_id
  WHERE da.date = ? 
    AND da.claimed_by IS NULL 
    AND (da.user_id = ? OR da.user_id IS NULL)
  ORDER BY m.area, m.name
`);

// Claim an assignment (technician takes the job)
export const claimAssignment = db.prepare(`
  UPDATE daily_assignments 
  SET claimed_by = ?, claimed_at = ? 
  WHERE id = ? AND claimed_by IS NULL
`);

// Complete an assignment
export const completeAssignment = db.prepare(`
  UPDATE daily_assignments 
  SET completed_by = ?, completed_at = ? 
  WHERE id = ? AND claimed_by = ?
`);

// Create daily assignments for all machines with daily forms for a given date
export const createDailyAssignments = db.prepare(`
  INSERT INTO daily_assignments (machine_id, form_id, date, created_at) 
  SELECT DISTINCT m.id, m.form_id, ?, datetime('now')
  FROM machines m
  JOIN forms f ON f.id = m.form_id
  WHERE f.type = 'daily' 
    AND NOT EXISTS (
      SELECT 1 FROM daily_assignments da 
      WHERE da.machine_id = m.id 
        AND da.form_id = m.form_id 
        AND da.date = ?
    )
`);

// Reset daily assignments for a new date (mark unclaimed/completed as available again)
export const resetDailyAssignments = db.prepare(`
  UPDATE daily_assignments 
  SET claimed_by = NULL, claimed_at = NULL, completed_by = NULL, completed_at = NULL 
  WHERE date = ?
`);

// Get assignment by ID
export const getAssignmentById = db.prepare(`
  SELECT da.*, u.username, m.name AS machine_name, m.area, f.name AS form_name
  FROM daily_assignments da
  JOIN machines m ON m.id = da.machine_id
  JOIN forms f ON f.id = da.form_id
  LEFT JOIN users u ON u.id = da.user_id
  WHERE da.id = ?
`);

// Delete assignment by ID
export const deleteAssignment = db.prepare(`
  DELETE FROM daily_assignments WHERE id = ?
`);

// List all machines with daily forms (for assignment generation)
export const listMachinesWithDailyForms = db.prepare(`
  SELECT DISTINCT m.id, m.name, m.area, m.form_id, f.name AS form_name
  FROM machines m
  JOIN forms f ON f.id = m.form_id AND f.type = 'daily'
  ORDER BY m.area, m.name
`);

// Count assignments for a date
export const countAssignmentsForDate = db.prepare(`
  SELECT COUNT(*) as count 
  FROM daily_assignments 
  WHERE date = ?
`);

// Get statistics for daily assignments
export const getDailyStats = db.prepare(`
  SELECT 
    COUNT(*) as total,
    COUNT(claimed_by) as claimed,
    COUNT(completed_by) as completed,
    COUNT(CASE WHEN claimed_by IS NULL THEN 1 END) as available
  FROM daily_assignments 
  WHERE date = ?
`);