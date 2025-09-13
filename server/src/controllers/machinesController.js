import fs from 'fs';
import path from 'path';
import { z } from 'zod';
import { listMachinesAll, listMachinesByArea, getMachine, insertMachine, updateMachine, updatePhoto, updateManual, updateWI, deleteMachine } from '../repositories/machinesRepo.js';
import { broadcast } from '../services/events.js';
import { getForm } from '../repositories/formsRepo.js';

const AREA_VALUES = ['UTILITY','SPECIAL PROCESS','WWTP'];

export function list(req, res){
  const area = req.query.area ? String(req.query.area).toUpperCase() : '';
  if (area) return res.json(listMachinesByArea.all(area));
  return res.json(listMachinesAll.all());
}

const UpsertSchema = z.object({
  name: z.string().min(1),
  area: z.enum(['UTILITY','SPECIAL PROCESS','WWTP']),
  description: z.string().optional().nullable(),
  form_id: z.number().int().optional().nullable(),
  order_index: z.number().int().optional()
});

export function create(req, res){
  const parsed = UpsertSchema.safeParse(req.body||{});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { name, area, description=null, form_id=null, order_index=0 } = parsed.data;
  if (form_id != null) {
    const f = getForm.get(form_id);
    if (!f) return res.status(400).json({ error: 'form_id invalid' });
  }
  const info = insertMachine.run(name.trim(), area, description, form_id, order_index);
  const rec = getMachine.get(info.lastInsertRowid);
  try { broadcast('machine_created', rec); } catch {}
  res.json(rec);
}

export function detail(req, res){
  const id = Number(req.params.id);
  const rec = getMachine.get(id);
  if (!rec) return res.status(404).json({ error: 'Machine not found' });
  res.json(rec);
}

export function update(req, res){
  const id = Number(req.params.id);
  const rec = getMachine.get(id);
  if (!rec) return res.status(404).json({ error: 'Machine not found' });
  const parsed = UpsertSchema.safeParse(req.body||{});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { name, area, description=null, form_id=null, order_index=0 } = parsed.data;
  if (form_id != null) {
    const f = getForm.get(form_id);
    if (!f) return res.status(400).json({ error: 'form_id invalid' });
  }
  updateMachine.run(name.trim(), area, description, form_id, order_index, id);
  const now = getMachine.get(id);
  try { broadcast('machine_updated', now); } catch {}
  res.json(now);
}

export function remove(req, res){
  const id = Number(req.params.id);
  const rec = getMachine.get(id);
  if (!rec) return res.status(404).json({ error: 'Machine not found' });
  try {
    if (rec.photo_url) {
      const p = rec.photo_url.startsWith('/') ? rec.photo_url.slice(1) : rec.photo_url;
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
  } catch {}
  deleteMachine.run(id);
  try { broadcast('machine_deleted', { id }); } catch {}
  res.json({ ok: true });
}

function uploadFile(req, res, filenamePrefix, maxSize, mimeToExt, updateFunc, urlKey) {
  const id = Number(req.params.id);
  const rec = getMachine.get(id);
  if (!rec) return res.status(404).json({ error: 'Machine not found' });

  const body = req.body || {};
  let data = body.file || body.image || body.pdf || body.doc || body.document || '';
  if (typeof data !== 'string' || data.length < 10) return res.status(400).json({ error: 'Invalid file' });

  let base64 = data;
  let ext = 'jpg'; // default
  const match = /^data:(.*?);base64,(.*)$/.exec(data);
  if (match) {
    base64 = match[2];
    const mime = match[1] || '';
    ext = mimeToExt(mime) || ext;
  }
  const buf = Buffer.from(base64, 'base64');
  if (buf.length > maxSize) return res.status(400).json({ error: 'File too large' });

  const dir = path.join(process.cwd(), 'server', 'uploads', 'machines');
  fs.mkdirSync(dir, { recursive: true });
  const filename = `${filenamePrefix}_${id}.${ext}`;
  const filepath = path.join(dir, filename);
  fs.writeFileSync(filepath, buf);
  const urlPath = `/uploads/machines/${filename}`;
  updateFunc.run(urlPath, id);
  const updated = getMachine.get(id);
  try { broadcast('machine_updated', updated); } catch {}
  res.json({ ok: true, [urlKey]: updated[urlKey] });
}

export function uploadPhoto(req, res){
  uploadFile(req, res, 'machine', 10*1024*1024, (mime) => {
    if (mime.includes('png')) return 'png';
    if (mime.includes('jpeg') || mime.includes('jpg')) return 'jpg';
    if (mime.includes('webp')) return 'webp';
    return 'jpg';
  }, updatePhoto, 'photo_url');
}

export function uploadManual(req, res){
  uploadFile(req, res, 'manual', 20*1024*1024, (mime) => {
    if (mime.includes('pdf')) return 'pdf';
    if (mime.includes('msword')) return 'doc';
    if (mime.includes('officedocument.wordprocessingml.document')) return 'docx';
    return 'pdf';
  }, updateManual, 'manual_url');
}

export function uploadWI(req, res){
  uploadFile(req, res, 'wi', 20*1024*1024, (mime) => {
    if (mime.includes('pdf')) return 'pdf';
    if (mime.includes('msword')) return 'doc';
    if (mime.includes('officedocument.wordprocessingml.document')) return 'docx';
    return 'pdf';
  }, updateWI, 'wi_url');
}
