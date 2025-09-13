import db from '../db.js';

export const listUsers = db.prepare(`SELECT id, username, nik, role, area, created_at FROM users ORDER BY id DESC`);
export const getUserByName = db.prepare(`SELECT * FROM users WHERE username=?`);

export const getUserByNik = db.prepare(`SELECT * FROM users WHERE nik=?`);

export const getUserByCredential = db.prepare(`SELECT * FROM users WHERE username=? OR nik=?`);
export const insertUser = db.prepare(`INSERT INTO users(username, nik, role, area, password_hash) VALUES (?, ?, ?, ?, ?)`);
export const deleteUser = db.prepare(`DELETE FROM users WHERE id=?`);
export const updatePassword = db.prepare(`UPDATE users SET password_hash=? WHERE id=?`);

export const updateUser = db.prepare(`UPDATE users SET username=?, nik=?, role=?, area=? WHERE id=?`);

export const insertLoginLog = db.prepare(`INSERT INTO login_logs (user_id, username, ip_address, success, action) VALUES (?, ?, ?, ?, ?)`);

export const getLoginLogs = db.prepare(`SELECT * FROM login_logs ORDER BY login_time DESC LIMIT 100`);

export const getLoginLogsPaginated = db.prepare(`SELECT * FROM login_logs ORDER BY login_time DESC LIMIT ? OFFSET ?`);

export const getLoginLogsCount = db.prepare(`SELECT COUNT(*) as total FROM login_logs`);

export const getAllConfig = db.prepare(`SELECT key, value FROM app_config`);
export const updateConfig = db.prepare(`UPDATE app_config SET value = ? WHERE key = ?`);
