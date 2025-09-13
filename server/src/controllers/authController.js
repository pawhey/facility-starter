import bcrypt from 'bcryptjs';
import { getUserByCredential, insertLoginLog } from '../repositories/usersRepo.js';
import { signToken } from '../middleware/auth.js';

export function login(req, res){
  const { username, password, nik } = req.body || {};
  if (!username && !nik) return res.status(400).json({ error: 'Username atau NIK tidak boleh kosong' });
  if (!password) return res.status(400).json({ error: 'Password tidak boleh kosong' });

  // Pass username and nik (or null if not provided) to getUserByCredential
  const user = getUserByCredential.get(username || null, nik || null);
  if (!user || !user.password_hash) {
    insertLoginLog.run(null, username, req.ip || 'unknown', 0, 'login');
    return res.status(401).json({ error: 'Kredensial tidak valid' });
  }
  const ok = bcrypt.compareSync(password, user.password_hash);
  if (!ok) {
    insertLoginLog.run(null, username, req.ip || 'unknown', 0, 'login');
    return res.status(401).json({ error: 'Kredensial tidak valid' });
  }
  insertLoginLog.run(user.id, user.username, req.ip || 'unknown', 1, 'login');
  const token = signToken({ id: user.id, username: user.username, role: user.role, area: user.area || null });
  res.json({ token, user: { id: user.id, username: user.username, role: user.role, area: user.area || null } });
}

export function me(req, res){
  res.json({ user: { id: req.user.id, username: req.user.username, role: req.user.role, area: req.user.area || null } });
}

export function logout(req, res){
  insertLoginLog.run(req.user.id, req.user.username, req.ip || 'unknown', 1, 'logout');
  res.json({ message: 'Logged out successfully' });
}
