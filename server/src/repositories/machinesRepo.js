import db from '../db.js';

export const listMachinesAll = db.prepare(
  `SELECT * FROM machines ORDER BY area ASC, order_index ASC, name ASC`
);

export const listMachinesByArea = db.prepare(
  `SELECT * FROM machines WHERE area = ? ORDER BY order_index ASC, name ASC`
);

export const getMachine = db.prepare(`SELECT * FROM machines WHERE id = ?`);

export const insertMachine = db.prepare(
  `INSERT INTO machines(name, area, description, form_id, order_index) VALUES (?,?,?,?,?)`
);

export const updateMachine = db.prepare(
  `UPDATE machines SET name=?, area=?, description=?, form_id=?, order_index=? WHERE id=?`
);

export const updatePhoto = db.prepare(
  `UPDATE machines SET photo_url=? WHERE id=?`
);

export const updateManual = db.prepare(
  `UPDATE machines SET manual_url=? WHERE id=?`
);

export const updateWI = db.prepare(
  `UPDATE machines SET wi_url=? WHERE id=?`
);

export const deleteMachine = db.prepare(`DELETE FROM machines WHERE id=?`);
