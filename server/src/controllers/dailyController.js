import * as dailyRepo from '../repositories/dailyAssignmentsRepo.js';
import * as machinesRepo from '../repositories/machinesRepo.js';
import * as formsRepo from '../repositories/formsRepo.js';
import * as submissionsRepo from '../repositories/submissionsRepo.js';
import { broadcast } from '../services/events.js';

// Helper to get today's date in YYYY-MM-DD format
function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

// Ensure daily assignments exist for today
export async function ensureDailyAssignments(req, res) {
  try {
    const today = getTodayDate();
    const count = dailyRepo.countAssignmentsForDate.get(today)?.count || 0;
    
    if (count === 0) {
      // Create assignments for all machines with daily forms
      const result = dailyRepo.createDailyAssignments.run(today, today);
      broadcast('daily_assignments_created', { date: today, count: result.changes });
    }
    
    // Return today's assignments
    const assignments = dailyRepo.listDailyAssignments.all(today);
    res.json(assignments);
  } catch (e) {
    res.status(500).json({ error: 'Failed to ensure daily assignments' });
  }
}

// List all daily assignments for a date (admin view)
export function listDailyAssignments(req, res) {
  if (req.user?.role === 'operator') return res.status(403).json({ error: 'Unauthorized' });
  try {
    const date = req.query.date || getTodayDate();
    const assignments = dailyRepo.listDailyAssignments.all(date);
    res.json(assignments);
  } catch (e) {
    res.status(500).json({ error: 'Failed to list daily assignments' });
  }
}

// List assignments for current user (technician view)
export function listUserDailyAssignments(req, res) {
  if (req.user?.role === 'operator') return res.status(403).json({ error: 'Unauthorized' });
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const date = req.query.date || getTodayDate();
    const assignments = dailyRepo.listDailyAssignmentsByUser.all(date, userId);
    res.json(assignments);
  } catch (e) {
    res.status(500).json({ error: 'Failed to list user assignments' });
  }
}

// List available assignments for user (unclaimed jobs)
export function listAvailableAssignments(req, res) {
  if (req.user?.role === 'operator') return res.status(403).json({ error: 'Unauthorized' });
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const date = req.query.date || getTodayDate();
    const assignments = dailyRepo.listAvailableDailyAssignments.all(date, userId);
    res.json(assignments);
  } catch (e) {
    res.status(500).json({ error: 'Failed to list available assignments' });
  }
}

// Claim an assignment (technician takes the job)
export function claimAssignment(req, res) {
  if (req.user?.role === 'operator') return res.status(403).json({ error: 'Unauthorized' });
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const assignmentId = Number(req.params.id);
    const now = new Date().toISOString();

    const result = dailyRepo.claimAssignment.run(userId, now, assignmentId);

    if (result.changes === 0) {
      return res.status(400).json({ error: 'Assignment not available or already claimed' });
    }

    const assignment = dailyRepo.getAssignmentById.get(assignmentId);
    broadcast('daily_assignment_claimed', {
      assignment_id: assignmentId,
      user_id: userId,
      machine_id: assignment.machine_id,
      form_id: assignment.form_id
    });

    res.json({ ok: true, assignment });
  } catch (e) {
    res.status(500).json({ error: 'Failed to claim assignment' });
  }
}

// Complete an assignment
export function completeAssignment(req, res) {
  if (req.user?.role === 'operator') return res.status(403).json({ error: 'Unauthorized' });
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const assignmentId = Number(req.params.id);
    const now = new Date().toISOString();

    // Verify the user claimed this assignment
    const assignment = dailyRepo.getAssignmentById.get(assignmentId);
    if (!assignment || assignment.claimed_by !== userId) {
      return res.status(403).json({ error: 'Not authorized to complete this assignment' });
    }

    const result = dailyRepo.completeAssignment.run(userId, now, assignmentId);

    if (result.changes === 0) {
      return res.status(400).json({ error: 'Failed to complete assignment' });
    }

    broadcast('daily_assignment_completed', {
      assignment_id: assignmentId,
      user_id: userId,
      machine_id: assignment.machine_id,
      form_id: assignment.form_id
    });

    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to complete assignment' });
  }
}

// Reset assignments for a new day (admin only)
export function resetDailyAssignments(req, res) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin only' });
  }
  
  try {
    const date = req.query.date || getTodayDate();
    const result = dailyRepo.resetDailyAssignments.run(date);
    
    broadcast('daily_assignments_reset', { date, reset_count: result.changes });
    res.json({ ok: true, reset_count: result.changes });
  } catch (e) {
    res.status(500).json({ error: 'Failed to reset assignments' });
  }
}

// Get daily statistics
export function getDailyStats(req, res) {
  try {
    const date = req.query.date || getTodayDate();
    const stats = dailyRepo.getDailyStats.get(date);
    res.json(stats);
  } catch (e) {
    res.status(500).json({ error: 'Failed to get daily stats' });
  }
}

// Get machines with daily forms (for dashboard)
export function listMachinesWithDailyForms(req, res) {
  try {
    const machines = dailyRepo.listMachinesWithDailyForms.all();
    res.json(machines);
  } catch (e) {
    res.status(500).json({ error: 'Failed to list machines with daily forms' });
  }
}

// Bulk assign users to daily assignments (admin feature)
export function bulkAssignUsers(req, res) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin only' });
  }
  
  try {
    const { date, user_id, machine_ids = [] } = req.body || {};
    if (!date || !user_id || !Array.isArray(machine_ids) || machine_ids.length === 0) {
      return res.status(400).json({ error: 'date, user_id, and machine_ids required' });
    }
    
    const updates = [];
    for (const machineId of machine_ids) {
      const assignment = dailyRepo.listDailyAssignments.all(date).find(a => a.machine_id === machineId);
      if (assignment && !assignment.claimed_by) {
        const result = dailyRepo.claimAssignment.run(user_id, new Date().toISOString(), assignment.id);
        if (result.changes > 0) {
          updates.push({ machine_id: machineId, assignment_id: assignment.id });
        }
      }
    }
    
    res.json({ ok: true, updated: updates.length, details: updates });
  } catch (e) {
    res.status(500).json({ error: 'Failed to bulk assign users' });
  }
}