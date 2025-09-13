import db from '../db.js';

export const insertCorrective = db.prepare(`INSERT INTO corrective(created_at, date, place, phone, created_by) VALUES (?,?,?,?,?)`);
export const insertItem = db.prepare(`INSERT INTO corrective_items(corrective_id, idx, machine, equipment, problem, action, time_start, time_end, status, pending_note) VALUES (?,?,?,?,?,?,?,?,?,?)`);

export const listRange = db.prepare(`
SELECT c.id, c.created_at, c.date, c.place, c.phone, c.created_by,
       i.id AS item_id, i.idx, i.machine, i.equipment, i.problem, i.action, i.time_start, i.time_end, i.status, i.pending_note, i.done_by, i.done_at, i.approval_status, i.approved_by, i.approved_at, i.approval_note
FROM corrective c
LEFT JOIN corrective_items i ON i.corrective_id = c.id
WHERE c.date >= ? AND c.date <= ?
ORDER BY c.created_at DESC, i.idx ASC`);

export const getDetail = db.prepare(`
SELECT c.id, c.created_at, c.date, c.place, c.phone, c.created_by,
       i.id AS item_id, i.idx, i.machine, i.equipment, i.problem, i.action, i.time_start, i.time_end, i.status, i.pending_note, i.done_by, i.done_at, i.approval_status, i.approved_by, i.approved_at, i.approval_note
FROM corrective c
LEFT JOIN corrective_items i ON i.corrective_id = c.id
WHERE c.id = ?
ORDER BY i.idx ASC`);

export const deleteItemsByCorrective = db.prepare(`DELETE FROM corrective_items WHERE corrective_id=?`);
export const deleteCorrective = db.prepare(`DELETE FROM corrective WHERE id=?`);

// options/history
export const listDistinctPlaces = db.prepare(`SELECT DISTINCT place AS v FROM corrective WHERE place IS NOT NULL AND place<>'' ORDER BY place`);
export const listDistinctMachines = db.prepare(`SELECT DISTINCT machine AS v FROM corrective_items WHERE machine IS NOT NULL AND machine<>'' ORDER BY machine`);
export const listDistinctMachinesByPlace = db.prepare(`
SELECT DISTINCT i.machine AS v
FROM corrective_items i
JOIN corrective c ON c.id = i.corrective_id
WHERE c.place=? AND i.machine IS NOT NULL AND i.machine<>''
ORDER BY i.machine`);
export const listDistinctEquipment = db.prepare(`SELECT DISTINCT equipment AS v FROM corrective_items WHERE equipment IS NOT NULL AND equipment<>'' ORDER BY equipment`);
export const listDistinctEquipmentByPlace = db.prepare(`
SELECT DISTINCT i.equipment AS v
FROM corrective_items i
JOIN corrective c ON c.id = i.corrective_id
WHERE c.place=? AND i.equipment IS NOT NULL AND i.equipment<>''
ORDER BY i.equipment`);
export const listDistinctEquipmentByPlaceMachine = db.prepare(`
SELECT DISTINCT i.equipment AS v
FROM corrective_items i
JOIN corrective c ON c.id = i.corrective_id
WHERE c.place=? AND i.machine=? AND i.equipment IS NOT NULL AND i.equipment<>''
ORDER BY i.equipment`);

// counters
export const countItemsByUserDate = db.prepare(`
SELECT COUNT(1) AS c
FROM corrective_items i
JOIN corrective c ON c.id = i.corrective_id
WHERE c.date = ? AND c.created_by = ?
`);

// find existing corrective by date + user + place
export const findCorrectiveByDateUserPlace = db.prepare(`
SELECT * FROM corrective WHERE date = ? AND created_by = ? AND place = ? ORDER BY created_at ASC LIMIT 1
`);

export const findCorrectiveByDateUser = db.prepare(`
SELECT * FROM corrective WHERE date = ? AND created_by = ? ORDER BY created_at ASC LIMIT 1
`);

export const getMaxIdxByCorrective = db.prepare(`
SELECT COALESCE(MAX(idx), 0) AS max_idx FROM corrective_items WHERE corrective_id = ?
`);

export const updateCorrectivePhone = db.prepare(`
UPDATE corrective SET phone = ? WHERE id = ?
`);

export const listCorrectiveByDateUser = db.prepare(`
SELECT id, created_at, place, phone FROM corrective WHERE date = ? AND created_by = ? ORDER BY created_at ASC
`);

export const listItemsByCorrective = db.prepare(`
SELECT id AS item_id, idx, machine, equipment, problem, action, time_start, time_end, status, pending_note, done_by, done_at, approval_status, approved_by, approved_at, approval_note
FROM corrective_items WHERE corrective_id = ? ORDER BY idx ASC
`);

export const markItemDone = db.prepare(`
UPDATE corrective_items SET approval_status='pending', action=COALESCE(?, action), time_start=COALESCE(?, time_start), time_end=COALESCE(?, time_end), done_by=?, done_at=?
WHERE id=?
`);

export const approveItem = db.prepare(`
UPDATE corrective_items SET approval_status='approved', status=1, approved_by=?, approved_at=?, approval_note=?
WHERE id=? AND approval_status='pending'
`);

export const rejectItem = db.prepare(`
UPDATE corrective_items SET approval_status='rejected', approved_by=?, approved_at=?, approval_note=?
WHERE id=? AND approval_status='pending'
`);
