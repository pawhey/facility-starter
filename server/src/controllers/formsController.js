import { z } from 'zod';
import ExcelJS from 'exceljs';
import { listForms as listFormsQuery, listFormsByType, listFormsByArea, listFormsByTypeAndArea, getForm, listFieldsActive, saveFormTx, deleteFormTx } from '../repositories/formsRepo.js';
import { broadcast } from '../services/events.js';
import { get, set, clear, clearAll } from '../services/cache.js';

export function listFormsHandler() { return listFormsQuery.all(); }

export function listFormsRoute(req, res) {
    const rawType = req.query.type;
    const rawArea = req.query.area;
    const type = (rawType || '').toString();
    const area = decodeURIComponent((rawArea || '').toString());
    console.log('DEBUG: Raw query params - type:', rawType, 'area:', rawArea);
    console.log('DEBUG: Processed params - type:', type, 'area:', area);
    const cacheKey = type && area ? `forms_${type}_${area}` : type ? `forms_${type}` : area ? `forms_area_${area}` : 'forms_all';
    let data = get(cacheKey);
    if (!data) {
      if (type && area) {
        console.log('DEBUG: Calling listFormsByTypeAndArea with type:', type, 'area:', area);
        data = listFormsByTypeAndArea.all(type, area);
        console.log('DEBUG: Query result count:', data.length);
        console.log('DEBUG: Query results:', data.map(f => ({ id: f.id, name: f.name, area: f.area, type: f.type })));
      } else if (type) {
        data = listFormsByType.all(type);
      } else if (area) {
        data = listFormsByArea.all(area);
      } else {
        data = listFormsQuery.all();
      }
      set(cacheKey, data);
    } else {
      console.log('DEBUG: Using cached data for key:', cacheKey, 'count:', data.length);
    }

    // Filter forms based on user role and area
    const user = req.user;
    if (user?.role === 'teknisi' && user?.area) {
      // For technicians, filter forms by their area
      console.log('DEBUG: Filtering for technician, user area:', user.area);
      data = data.filter(form => form.area === user.area);
      console.log('DEBUG: After technician filter, count:', data.length);
    }

    console.log('DEBUG: Final response count:', data.length);
    return res.json(data);
  }

export function getFormById(req, res) {
  const id = Number(req.params.id);
  const form = getForm.get(id);
  if (!form) return res.status(404).json({ error: 'Form not found' });
  const fields = listFieldsActive.all(id);
  let schedule_options = [];
  try { schedule_options = form.schedule_options ? JSON.parse(form.schedule_options) : []; } catch {}
  res.json({ ...form, schedule_options, fields });
}

const FieldSchema = z.object({
  field_key: z.string().optional(),
  label: z.string().min(1),
  type: z.enum(['text','number','boolean','date','time','select','textarea']).default('text'),
  required: z.boolean().optional(),
  unit: z.string().nullable().optional(),
  min: z.number().nullable().optional(),
  max: z.number().nullable().optional(),
  order_index: z.number().int().optional(),
  options: z.array(z.string()).nullable().optional(),
  archived: z.boolean().optional()
});

const SCHEDULES = ['Weekly','Monthly','Quarterly','Semi Annually','Annually'];
const FormSchema = z.object({
  id: z.number().int().nullish().transform(v => v ?? undefined),
  name: z.string().min(1),
  description: z.string().optional(),
  type: z.enum(['daily','tpm']).default('daily'),
  area: z.enum(['UTILITY','SPECIAL PROCESS','WWTP']).default('UTILITY'),
  fields: z.array(FieldSchema).default([]),
  schedule_options: z.array(z.enum(SCHEDULES)).nullish().transform(v => v ?? undefined)
});

export function createOrUpdateForm(req, res) {
  const parsed = FormSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const formId = saveFormTx(parsed.data);
  const form = getForm.get(formId);
  let schedule_options = [];
  try { schedule_options = form.schedule_options ? JSON.parse(form.schedule_options) : []; } catch {}
  const resp = { ...form, schedule_options };
  clearAll();
  try { broadcast('form_saved', { id: resp.id, name: resp.name, type: resp.type }); } catch {}
  res.json(resp);
}

export function deleteForm(req, res){
  const id = Number(req.params.id);
  const form = getForm.get(id);
  if (!form) return res.status(404).json({ error: 'Form not found' });
  deleteFormTx(id);
  clearAll();
  try { broadcast('form_deleted', { id }); } catch {}
  res.json({ ok: true });
}

export async function importTemplate(req, res){
  const body = req.body || {};
  let data = body.file || body.template || '';
  if (typeof data !== 'string' || data.length < 10) return res.status(400).json({ error: 'Invalid template' });

  // data URL expected
  let base64 = data;
  let mime = '';
  const match = /^data:(.*?);base64,(.*)$/.exec(data);
  if (match) { mime = match[1] || ''; base64 = match[2]; }
  const buf = Buffer.from(base64, 'base64');

  // JSON template
  if (mime.includes('json')) {
    try {
      const obj = JSON.parse(buf.toString('utf8'));
      const fields = (obj.fields||[]).map((f, i) => {
        const label = String(f.label||'').trim();
        let type = ['text','number','boolean','date','time','select','textarea'].includes(String(f.type||'text')) ? f.type : 'text';
        if (type === 'text') {
          type = inferTypeFromLabel(label);
        }
        let unit = f.unit ?? null;
        if (unit === null) {
          unit = inferUnitFromLabel(label);
        }
        return {
          label,
          type,
          required: !!f.required,
          unit,
          min: Number.isFinite(f.min) ? f.min : null,
          max: Number.isFinite(f.max) ? f.max : null,
          options: Array.isArray(f.options) && f.options.length > 0 ? f.options.map(String) : (type === 'select' ? ['OK', 'NG'] : null),
          order_index: Number.isFinite(f.order_index) ? f.order_index : i
        };
      }).filter(x => x.label);
      return res.json({ name: obj.name||'', description: obj.description||'', type: obj.type||'daily', schedule_options: obj.schedule_options||[], fields });
    } catch (e) { return res.status(400).json({ error: 'Invalid JSON template' }); }
  }

  // XLSX or CSV template
  if (mime.includes('spreadsheetml') || mime.includes('excel') || mime.includes('officedocument') || mime.includes('text/csv') || mime.includes('csv')){
    try {
      const wb = new ExcelJS.Workbook();
      let ws;
      if (mime.includes('text/csv')) {
        await wb.csv.read(buf, { sheetName: 'Sheet1' });
        ws = wb.getWorksheet('Sheet1');
      } else {
        await wb.xlsx.load(buf);
        ws = wb.worksheets[0];
      }
      if (!ws) return res.status(400).json({ error: 'No worksheet found' });
      // find header row with flexible column names
      const possibleColumns = {
        label: ['label', 'field name', 'name', 'field', 'label_field'],
        type: ['type', 'field type', 'tipe'],
        required: ['required', 'wajib', 'is required'],
        unit: ['unit', 'satuan'],
        min: ['min', 'minimum'],
        max: ['max', 'maximum'],
        options: ['options', 'pilihan', 'choices'],
        order_index: ['order', 'order index', 'urutan']
      };
      let headerRowIdx = 1;
      let header = [];
      for (let r = 1; r <= Math.min(10, ws.rowCount); r++){
        const vals = (ws.getRow(r).values||[]).map(v => String(v||'').trim().toLowerCase());
        const hasLabelCol = possibleColumns.label.some(lab => vals.some(v => v === lab));
        if (hasLabelCol) { headerRowIdx = r; header = vals; break; }
      }
      if (!header.length) return res.status(400).json({ error: 'Header row with label column not found (tried: label, field name, name, etc.)' });
      const findColIndex = (colType) => {
        return header.findIndex(h => possibleColumns[colType].some(name => h === name));
      };
      const iLabel = findColIndex('label');
      const iType = findColIndex('type');
      const iReq = findColIndex('required');
      const iUnit = findColIndex('unit');
      const iMin = findColIndex('min');
      const iMax = findColIndex('max');
      const iOpts = findColIndex('options');
      const iOrder = findColIndex('order_index');
      if (iLabel === -1) return res.status(400).json({ error: 'Label column not found' });
      const fields = [];
      for (let r = headerRowIdx+1; r <= ws.rowCount; r++){
        const row = ws.getRow(r).values || [];
        const cell = (i) => {
          const v = row[i+1]; // ExcelJS rows are 1-based and have an empty first element in values
          return (v && typeof v === 'object' && v.richText) ? v.richText.map(rt=>rt.text).join('') : v;
        };
        const label = String(cell(iLabel)||'').trim();
        if (!label) continue;
        const rawType = String(cell(iType)||'').trim().toLowerCase();
        let type = ['text','number','boolean','date','time','select','textarea'].includes(rawType) ? rawType : 'text';
        if (type === 'text') {
          type = inferTypeFromLabel(label);
        }
        const req = String(cell(iReq)||'').toLowerCase();
        const required = (req==='1'||req==='true'||req==='yes'||req==='y');
        let unit = cell(iUnit) != null && String(cell(iUnit)).trim()!=='' ? String(cell(iUnit)) : null;
        if (unit === null) {
          unit = inferUnitFromLabel(label);
        }
        const min = Number(cell(iMin)); const minV = Number.isFinite(min) ? min : null;
        const max = Number(cell(iMax)); const maxV = Number.isFinite(max) ? max : null;
        const options = (() => {
          let rawOpts = null;
          const raw = cell(iOpts);
          if (raw == null || String(raw).trim()==='') {
            rawOpts = null;
          } else if (Array.isArray(raw)) {
            rawOpts = raw.map(x=>String(x));
          } else {
            rawOpts = String(raw).split(',').map(s=>s.trim()).filter(Boolean);
          }
          return rawOpts && rawOpts.length > 0 ? rawOpts : (type === 'select' ? ['OK', 'NG'] : null);
        })();
        const order_index = Number(cell(iOrder)); const order = Number.isFinite(order_index) ? order_index : (fields.length);
        fields.push({ label, type, required, unit, min: minV, max: maxV, options, order_index: order });
      }

      function inferTypeFromLabel(label) {
        const lower = label.toLowerCase();
        if (lower.includes('temperature') || lower.includes('pressure') || lower.includes('speed') || lower.includes('weight') || lower.includes('length') || lower.includes('volume') || lower.includes('flow')) {
          return 'number';
        }
        if (lower.includes('date') || lower.includes('tanggal')) {
          return 'date';
        }
        if (lower.includes('time') || lower.includes('waktu')) {
          return 'time';
        }
        if (lower.includes('status') || lower.includes('condition') || lower.includes('kondisi') || lower.includes('ok') || lower.includes('ng')) {
          return 'select';
        }
        if (lower.includes('description') || lower.includes('keterangan') || lower.includes('note')) {
          return 'textarea';
        }
        if (lower.includes('yes') || lower.includes('no') || lower.includes('true') || lower.includes('false')) {
          return 'boolean';
        }
        return 'text';
      }

      function inferUnitFromLabel(label) {
        const lower = label.toLowerCase();
        if (lower.includes('temperature') || lower.includes('temp')) return '°C';
        if (lower.includes('pressure') || lower.includes('tekanan')) return 'bar';
        if (lower.includes('speed') || lower.includes('kecepatan')) return 'rpm';
        if (lower.includes('weight') || lower.includes('berat')) return 'kg';
        if (lower.includes('length') || lower.includes('panjang')) return 'mm';
        if (lower.includes('volume') || lower.includes('volume')) return 'L';
        if (lower.includes('flow') || lower.includes('aliran')) return 'L/min';
        if (lower.includes('voltage') || lower.includes('tegangan')) return 'V';
        if (lower.includes('current') || lower.includes('arus')) return 'A';
        return null;
      }
      let name = '';
      if (ws.name && ws.name !== 'Sheet1') {
        name = ws.name;
      } else {
        const firstCell = ws.getRow(1).getCell(1).value;
        name = String(firstCell || '').trim() || 'Imported Form';
      }
      return res.json({ name, description: '', type: 'daily', schedule_options: [], fields });
    } catch (e) { return res.status(400).json({ error: 'Failed to parse Excel/CSV template' }); }
  }

  return res.status(400).json({ error: 'Unsupported template format. Use JSON or Excel (.xlsx).' });
}
