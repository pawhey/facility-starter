import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { listUsers, getUserByName, getUserByNik, insertUser, deleteUser, updatePassword, updateUser, getLoginLogs, getLoginLogsPaginated, getLoginLogsCount, getAllConfig, updateConfig } from '../repositories/usersRepo.js';

export function list(req, res){
  res.json(listUsers.all());
}

const CreateSchema = z.object({
  username: z.string().min(3).max(60),
  nik: z.string().max(16).optional(),
  role: z.enum(['operator','admin','teknisi','leader','supervisor']).default('operator'),
  area: z.enum(['UTILITY','SPECIAL PROCESS','WWTP']).nullable().optional(),
  password: z.string().min(6)
}).refine(v => (v.role !== 'teknisi') || (!!v.area), { message: 'Area wajib untuk Teknisi', path: ['area'] });

export function create(req, res){
  const parsed = CreateSchema.safeParse(req.body || {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { username, nik = null, role, password, area = null } = parsed.data;
  const exists = getUserByName.get(username);
  if (exists) return res.status(409).json({ error: 'Username already exists' });
  if (nik) {
    const existsNik = getUserByNik.get(nik);
    if (existsNik) return res.status(409).json({ error: 'NIK already exists' });
  }
  const hash = bcrypt.hashSync(password, 10);
  insertUser.run(username, nik, role, area, hash);
  res.json({ ok: true });
}

export function remove(req, res){
  const id = Number(req.params.id);
  deleteUser.run(id);
  res.json({ ok: true });
}

export function changePassword(req, res){
  const id = Number(req.params.id);
  const schema = z.object({ password: z.string().min(6) });
  const parsed = schema.safeParse(req.body || {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const hash = bcrypt.hashSync(parsed.data.password, 10);
  updatePassword.run(hash, id);
  res.json({ ok: true });
}

export function getLoginLogsController(req, res){
  const page = parseInt(req.query.page) || 1;
  const limit = 10;
  const offset = (page - 1) * limit;

  const logs = getLoginLogsPaginated.all(limit, offset);
  const totalResult = getLoginLogsCount.get();
  const total = totalResult.total;
  const totalPages = Math.ceil(total / limit);

  res.json({
    logs,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems: total,
      hasNext: page < totalPages,
      hasPrev: page > 1
    }
  });
}

const UpdateSchema = z.object({
  username: z.string().min(3).max(60),
  nik: z.string().max(16).optional(),
  role: z.enum(['operator','admin','teknisi','leader','supervisor']),
  area: z.enum(['UTILITY','SPECIAL PROCESS','WWTP']).nullable().optional(),
}).refine(v => (v.role !== 'teknisi') || (!!v.area), { message: 'Area wajib untuk Teknisi', path: ['area'] });

export function update(req, res){
  const id = Number(req.params.id);
  const parsed = UpdateSchema.safeParse(req.body || {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { username, nik = null, role, area = null } = parsed.data;
  // Check username uniqueness
  const existingUser = getUserByName.get(username);
  if (existingUser && existingUser.id !== id) {
    return res.status(409).json({ error: 'Username already exists' });
  }
  // Check NIK uniqueness if provided
  if (nik) {
    const existingNik = getUserByNik.get(nik);
    if (existingNik && existingNik.id !== id) {
      return res.status(409).json({ error: 'NIK already exists' });
    }
  }
  updateUser.run(username, nik, role, area, id);
  res.json({ ok: true });
}

export function getConfig(req, res) {
  const configs = getAllConfig.all();
  const configObj = {};
  configs.forEach(c => configObj[c.key] = c.value);
  res.json(configObj);
}

export function updateConfigEndpoint(req, res) {
  const key = req.params.key;
  const value = req.body.value;
  if (!key) return res.status(400).json({ error: 'Key required' });
  updateConfig.run(value, key);
  res.json({ ok: true });
}
