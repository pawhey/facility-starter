import db from '../db.js';
import { slugify } from '../utils/slugify.js';


export const listForms = db.prepare(`SELECT * FROM forms ORDER BY id DESC`);
export const listFormsByType = db.prepare(`SELECT * FROM forms WHERE type=? ORDER BY id DESC`);
export const listFormsByArea = db.prepare(`SELECT * FROM forms WHERE area=? ORDER BY id DESC`);
export const listFormsByTypeAndArea = db.prepare(`SELECT * FROM forms WHERE type=? AND area=? ORDER BY id DESC`);
export const getForm = db.prepare(`SELECT * FROM forms WHERE id=?`);
export const insertForm = db.prepare(`INSERT INTO forms(name, description, type, area, schedule_options) VALUES (?, ?, ?, ?, ?)`);
export const updateFormInfo = db.prepare(`UPDATE forms SET name=?, description=?, type=?, area=?, schedule_options=? WHERE id=?`);
export const listFieldsActive = db.prepare(`SELECT * FROM fields WHERE form_id=? AND archived=0 ORDER BY order_index ASC, id ASC`);
export const listFieldsAll = db.prepare(`SELECT * FROM fields WHERE form_id=? ORDER BY order_index ASC, id ASC`);


const upsertFieldStmt = db.prepare(`
INSERT INTO fields(form_id, field_key, label, type, required, unit, min, max, options, order_index, archived)
VALUES (@form_id, @field_key, @label, @type, @required, @unit, @min, @max, @options, @order_index, @archived)
ON CONFLICT(form_id, field_key) DO UPDATE SET
label=excluded.label,
type=excluded.type,
required=excluded.required,
unit=excluded.unit,
min=excluded.min,
max=excluded.max,
options=excluded.options,
order_index=excluded.order_index,
archived=excluded.archived
`);


export function upsertField(rec){
return upsertFieldStmt.run(rec);
}


export function saveFormTx({ id, name, description, type='daily', area='UTILITY', fields, schedule_options }){
  return db.transaction(() => {
    let formId = id;
    if (!formId) {
      const info = insertForm.run(name, description || '', type || 'daily', area || 'UTILITY', schedule_options ? JSON.stringify(schedule_options) : null);
      formId = info.lastInsertRowid;
    } else {
      updateFormInfo.run(name, description || '', type || 'daily', area || 'UTILITY', schedule_options ? JSON.stringify(schedule_options) : null, formId);
    }


const keys = [];
(fields||[]).forEach((f, idx) => {
const field_key = (f.field_key?.trim()) || slugify(f.label || `field_${idx+1}`);
keys.push(field_key);
upsertField({
form_id: formId,
field_key,
label: f.label?.trim() || field_key,
type: f.type || 'text',
required: f.required ? 1 : 0,
unit: f.unit || null,
min: f.min ?? null,
max: f.max ?? null,
options: f.options ? JSON.stringify(f.options) : null,
order_index: Number.isFinite(f.order_index) ? f.order_index : idx,
archived: f.archived ? 1 : 0
});
});


if (keys.length > 0) {
const placeholders = keys.map(() => '?').join(',');
db.prepare(`UPDATE fields SET archived=1 WHERE form_id=? AND field_key NOT IN (${placeholders})`).run(formId, ...keys);
}


return formId;
}).immediate();
}

// Deletion helpers
const deleteValuesByForm = db.prepare(`DELETE FROM values_map WHERE submission_id IN (SELECT id FROM submissions WHERE form_id=?)`);
const deleteSubmissionsByForm = db.prepare(`DELETE FROM submissions WHERE form_id=?`);
const deleteFieldsByForm = db.prepare(`DELETE FROM fields WHERE form_id=?`);
const updateMachinesFormIdNull = db.prepare(`UPDATE machines SET form_id=NULL WHERE form_id=?`);
const deleteTpmAssignmentsByForm = db.prepare(`DELETE FROM tpm_assignments WHERE form_id=?`);
const deleteDailyAssignmentsByForm = db.prepare(`DELETE FROM daily_assignments WHERE form_id=?`);
const deleteFormById = db.prepare(`DELETE FROM forms WHERE id=?`);

export function deleteFormTx(formId){
  return db.transaction((id) => {
    deleteValuesByForm.run(id);
    deleteSubmissionsByForm.run(id);
    deleteFieldsByForm.run(id);
    updateMachinesFormIdNull.run(id);
    deleteTpmAssignmentsByForm.run(id);
    deleteDailyAssignmentsByForm.run(id);
    deleteFormById.run(id);
  }).immediate(formId);
}
