import dayjs from 'dayjs';
import { getForm, listFieldsAll } from '../repositories/formsRepo.js';
import { getSubmissionRows, getSubmissionRowsApprovedOnly, getSubmissionRowsWithStatus } from '../repositories/submissionsRepo.js';
import { buildWorkbook } from '../services/excelService.js';
import { slugify } from '../utils/slugify.js';
import db from '../db.js';
import * as Corrective from './correctiveController.js';
import * as Sparepart from './sparepartController.js';
import * as TPM from './tpmController.js';
import * as WorkOrder from './workOrderController.js';

export async function exportXlsx(req, res) {
  const formId = Number(req.params.id);
  const form = getForm.get(formId);
  if (!form) return res.status(404).json({ error: 'Form not found' });

  const from = req.query.from ? dayjs(req.query.from).startOf('day') : dayjs().startOf('day');
  const to = req.query.to ? dayjs(req.query.to).endOf('day') : dayjs().endOf('day');
  const includeUnapproved = req.query.includeUnapproved === 'true';

  const fields = listFieldsAll.all(formId);
  const activeFields = fields.filter(f => !f.archived);

  let stmt;
  if (String(form.type||'') === 'tpm') {
    stmt = includeUnapproved ? getSubmissionRowsWithStatus : getSubmissionRowsApprovedOnly;
  } else {
    stmt = getSubmissionRows;
  }
  const rows = stmt.all(formId, from.toISOString(), to.toISOString());
  const dataMap = new Map();
  for (const r of rows) {
    if (!dataMap.has(r.id)) dataMap.set(r.id, {
      submitted_at: r.submitted_at,
      submitted_by: r.submitted_by,
      note: r.note,
      schedule: r.schedule || '',
      machine_name: r.machine_name || '',
      machine_area: r.machine_area || '',
      approved: r.approved !== undefined ? r.approved : true, // Default to true for non-TPM or when not including unapproved
      values: {}
    });
    dataMap.get(r.id).values[r.field_key] = r.value;
  }
  const data = Array.from(dataMap.values());

  // Build title: "Judul Tipe - Judul Form (Jadwal, jika TPM)"
  const typeTitle = (String(form.type||'') === 'tpm') ? 'TPM' : 'DAILY CHECK';
  let scheduleLabel = '';
  if (String(form.type||'') === 'tpm') {
    try {
          const schedules = (data||[]).map(d => String(d.schedule||'').trim()).filter(Boolean);
          const uniq = Array.from(new Set(schedules));
          if (uniq.length === 1) {
            scheduleLabel = uniq[0];
          } else if (uniq.length > 1) {
            scheduleLabel = `${uniq.length} schedules`;
          }
        } catch {}
  }
  const title = `${typeTitle} - ${form.name}${scheduleLabel?` (${scheduleLabel})`:''}`;

  const wb = await buildWorkbook({ form, activeFields, data, from, to, title });
  const buf = await wb.xlsx.writeBuffer();

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${slugify(form.name)}_${from.format('YYYYMMDD')}-${to.format('YYYYMMDD')}.xlsx"`);
  res.send(Buffer.from(buf));
}

// General export functionality
export async function generateExport(req, res) {
  const { type, date, area, wo_type } = req.query;
  const userId = req.user.id;

  try {
    let data = [];
    let filename = '';
    let title = '';

    switch (type) {
      case 'daily':
        // Export daily check data
        const dailyDate = date ? dayjs(date) : dayjs();
        const dailyFrom = dailyDate.startOf('day');
        const dailyTo = dailyDate.endOf('day');

        // Get all forms and their submissions for the date
        const forms = db.prepare('SELECT * FROM forms WHERE type != "tpm"').all();
        for (const form of forms) {
          const fields = listFieldsAll.all(form.id);
          const activeFields = fields.filter(f => !f.archived);
          const rows = getSubmissionRows.all(form.id, dailyFrom.toISOString(), dailyTo.toISOString());

          const dataMap = new Map();
          for (const r of rows) {
            if (!dataMap.has(r.id)) dataMap.set(r.id, {
              submitted_at: r.submitted_at,
              submitted_by: r.submitted_by,
              note: r.note,
              machine_name: r.machine_name || '',
              machine_area: r.machine_area || '',
              values: {}
            });
            dataMap.get(r.id).values[r.field_key] = r.value;
          }

          data.push({
            form_name: form.name,
            form_type: form.type,
            submissions: Array.from(dataMap.values()),
            fields: activeFields
          });
        }

        filename = `daily_check_${dailyDate.format('YYYYMMDD')}`;
        title = `Daily Check - ${dailyDate.format('DD/MM/YYYY')}`;
        break;

      case 'tpm':
        // Export TPM data
        const tpmAreaFilter = area || '';
        const includeUnapproved = req.query.includeUnapproved === 'true';
        const tpmForms = db.prepare('SELECT * FROM forms WHERE type = "tpm"').all();

        for (const form of tpmForms) {
          if (tpmAreaFilter && !form.name.toLowerCase().includes(tpmAreaFilter.toLowerCase())) continue;

          const fields = listFieldsAll.all(form.id);
          const activeFields = fields.filter(f => !f.archived);
          const stmt = includeUnapproved ? getSubmissionRowsWithStatus : getSubmissionRowsApprovedOnly;
          const rows = stmt.all(form.id, dayjs().subtract(30, 'days').toISOString(), dayjs().toISOString());

          const dataMap = new Map();
          for (const r of rows) {
            if (!dataMap.has(r.id)) dataMap.set(r.id, {
              submitted_at: r.submitted_at,
              submitted_by: r.submitted_by,
              note: r.note,
              schedule: r.schedule || '',
              machine_name: r.machine_name || '',
              machine_area: r.machine_area || '',
              approved: r.approved !== undefined ? r.approved : true,
              values: {}
            });
            dataMap.get(r.id).values[r.field_key] = r.value;
          }

          data.push({
            form_name: form.name,
            form_type: form.type,
            submissions: Array.from(dataMap.values()),
            fields: activeFields
          });
        }

        filename = `tpm_${tpmAreaFilter || 'all'}_${dayjs().format('YYYYMMDD')}`;
        title = `TPM Data - ${tpmAreaFilter || 'All Areas'}`;
        break;

      case 'sparepart':
        // Export sparepart data
        const spareparts = db.prepare(`
          SELECT si.*, s.name, s.part_number, s.description, s.unit, s.min_stock, s.max_stock
          FROM sparepart_items s
          LEFT JOIN sparepart_in si ON s.id = si.item_id
          ORDER BY si.created_at DESC
        `).all();

        data = spareparts;
        filename = `spareparts_${dayjs().format('YYYYMMDD')}`;
        title = 'Sparepart Inventory';
        break;

      case 'workorder':
        // Export work order data
        let woQuery = 'SELECT * FROM work_orders';
        const woParams = [];

        if (wo_type) {
          woQuery += ' WHERE type = ?';
          woParams.push(wo_type);
        }

        woQuery += ' ORDER BY created_at DESC';
        const workorders = db.prepare(woQuery).all(...woParams);

        data = workorders;
        filename = `work_orders_${wo_type || 'all'}_${dayjs().format('YYYYMMDD')}`;
        title = `Work Orders - ${wo_type || 'All Types'}`;
        break;

      case 'corrective':
        // Export corrective data
        const corrective = db.prepare('SELECT * FROM corrective ORDER BY created_at DESC').all();
        data = corrective;
        filename = `corrective_${dayjs().format('YYYYMMDD')}`;
        title = 'Corrective Maintenance';
        break;

      default:
        return res.status(400).json({ error: 'Invalid export type' });
    }

    // Save export record
    const exportId = db.prepare(`
      INSERT INTO exports (type, filter, created_by, data, filename, title)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      type,
      JSON.stringify({ date, area, wo_type }),
      userId,
      JSON.stringify(data),
      filename,
      title
    ).lastInsertRowid;

    res.json({ id: exportId, message: 'Export generated successfully' });

  } catch (error) {
    console.error('Export generation error:', error);
    res.status(500).json({ error: 'Failed to generate export' });
  }
}

export async function listExports(req, res) {
  try {
    const exports = db.prepare(`
      SELECT id, type, filter, filename, title, created_at, created_by,
             (SELECT username FROM users WHERE id = created_by) as created_by_name
      FROM exports
      ORDER BY created_at DESC
    `).all();

    // Set cache control headers to prevent caching
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    console.log('Returning exports:', exports.length);
    res.json(exports);
  } catch (error) {
    console.error('List exports error:', error);
    res.status(500).json({ error: 'Failed to list exports' });
  }
}

export async function downloadExport(req, res) {
  const { id } = req.params;

  try {
    const exportRecord = db.prepare('SELECT * FROM exports WHERE id = ?').get(id);
    if (!exportRecord) {
      return res.status(404).json({ error: 'Export not found' });
    }

    const data = JSON.parse(exportRecord.data);

    // Generate Excel file based on type
    let wb;
    if (exportRecord.type === 'daily' || exportRecord.type === 'tpm') {
      // For form-based exports
      wb = await buildWorkbook({
        form: { name: exportRecord.title },
        activeFields: [],
        data: data.flatMap(d => d.submissions || []),
        from: dayjs(),
        to: dayjs(),
        title: exportRecord.title
      });
    } else {
      // For other types, create simple Excel
      const ExcelJS = (await import('exceljs')).default;
      wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet(exportRecord.title);

      if (data.length > 0) {
        // Add headers
        const headers = Object.keys(data[0]);
        ws.addRow(headers);

        // Add data rows
        data.forEach(row => {
          ws.addRow(Object.values(row));
        });
      }
    }

    const buf = await wb.xlsx.writeBuffer();

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${exportRecord.filename}.xlsx"`);
    res.send(Buffer.from(buf));

  } catch (error) {
    console.error('Download export error:', error);
    res.status(500).json({ error: 'Failed to download export' });
  }
}

export async function updateExport(req, res) {
  const { id } = req.params;
  const { name, description } = req.body;

  try {
    const result = db.prepare(`
      UPDATE exports
      SET filename = ?, title = ?
      WHERE id = ?
    `).run(name || `export_${id}`, name || `Export ${id}`, id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Export not found' });
    }

    res.json({ message: 'Export updated successfully' });
  } catch (error) {
    console.error('Update export error:', error);
    res.status(500).json({ error: 'Failed to update export' });
  }
}

export async function deleteExport(req, res) {
  const { id } = req.params;

  try {
    const result = db.prepare('DELETE FROM exports WHERE id = ?').run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Export not found' });
    }

    res.json({ message: 'Export deleted successfully' });
  } catch (error) {
    console.error('Delete export error:', error);
    res.status(500).json({ error: 'Failed to delete export' });
  }
}

export async function regenerateExport(req, res) {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const exportRecord = db.prepare('SELECT * FROM exports WHERE id = ?').get(id);
    if (!exportRecord) {
      return res.status(404).json({ error: 'Export not found' });
    }

    const { type, date, area, wo_type } = JSON.parse(exportRecord.filter || '{}');
    const includeUnapproved = req.query.includeUnapproved === 'true';

    let data = [];
    let filename = exportRecord.filename;
    let title = exportRecord.title;

    switch (type) {
      case 'daily':
        const dailyDate = date ? dayjs(date) : dayjs();
        const dailyFrom = dailyDate.startOf('day');
        const dailyTo = dailyDate.endOf('day');

        const forms = db.prepare('SELECT * FROM forms WHERE type != "tpm"').all();
        for (const form of forms) {
          const fields = listFieldsAll.all(form.id);
          const activeFields = fields.filter(f => !f.archived);
          const rows = getSubmissionRows.all(form.id, dailyFrom.toISOString(), dailyTo.toISOString());

          const dataMap = new Map();
          for (const r of rows) {
            if (!dataMap.has(r.id)) dataMap.set(r.id, {
              submitted_at: r.submitted_at,
              submitted_by: r.submitted_by,
              note: r.note,
              machine_name: r.machine_name || '',
              machine_area: r.machine_area || '',
              values: {}
            });
            dataMap.get(r.id).values[r.field_key] = r.value;
          }

          data.push({
            form_name: form.name,
            form_type: form.type,
            submissions: Array.from(dataMap.values()),
            fields: activeFields
          });
        }
        break;

      case 'tpm':
        const tpmAreaFilter = area || '';
        const tpmForms = db.prepare('SELECT * FROM forms WHERE type = "tpm"').all();

        for (const form of tpmForms) {
          if (tpmAreaFilter && !form.name.toLowerCase().includes(tpmAreaFilter.toLowerCase())) continue;

          const fields = listFieldsAll.all(form.id);
          const activeFields = fields.filter(f => !f.archived);
          const stmt = includeUnapproved ? getSubmissionRowsWithStatus : getSubmissionRowsApprovedOnly;
          const rows = stmt.all(form.id, dayjs().subtract(30, 'days').toISOString(), dayjs().toISOString());

          const dataMap = new Map();
          for (const r of rows) {
            if (!dataMap.has(r.id)) dataMap.set(r.id, {
              submitted_at: r.submitted_at,
              submitted_by: r.submitted_by,
              note: r.note,
              schedule: r.schedule || '',
              machine_name: r.machine_name || '',
              machine_area: r.machine_area || '',
              approved: r.approved !== undefined ? r.approved : true,
              values: {}
            });
            dataMap.get(r.id).values[r.field_key] = r.value;
          }

          data.push({
            form_name: form.name,
            form_type: form.type,
            submissions: Array.from(dataMap.values()),
            fields: activeFields
          });
        }
        break;

      case 'sparepart':
        const spareparts = db.prepare(`
          SELECT si.*, s.name, s.part_number, s.description, s.unit, s.min_stock, s.max_stock
          FROM sparepart_items s
          LEFT JOIN sparepart_in si ON s.id = si.item_id
          ORDER BY si.created_at DESC
        `).all();
        data = spareparts;
        break;

      case 'workorder':
        let woQuery = 'SELECT * FROM work_orders';
        const woParams = [];

        if (wo_type) {
          woQuery += ' WHERE type = ?';
          woParams.push(wo_type);
        }

        woQuery += ' ORDER BY created_at DESC';
        const workorders = db.prepare(woQuery).all(...woParams);
        data = workorders;
        break;

      case 'corrective':
        const corrective = db.prepare('SELECT * FROM corrective ORDER BY created_at DESC').all();
        data = corrective;
        break;

      default:
        return res.status(400).json({ error: 'Invalid export type' });
    }

    // Update the export record with refreshed data
    db.prepare(`
      UPDATE exports
      SET data = ?, created_at = datetime('now')
      WHERE id = ?
    `).run(JSON.stringify(data), id);

    res.json({ id: id, message: 'Export regenerated successfully' });

  } catch (error) {
    console.error('Regenerate export error:', error);
    res.status(500).json({ error: 'Failed to regenerate export' });
  }
}
