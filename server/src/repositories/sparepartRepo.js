import db from '../db.js';

export const insertUsage = db.prepare(`
  INSERT INTO sparepart_usage(date, kind, machine, part_name, part_number, qty, unit, used_by, note)
  VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

export const listUsage = db.prepare(`
  SELECT id, created_at, date, kind, machine, part_name, part_number, qty, unit, used_by, note
  FROM sparepart_usage
  WHERE datetime(date) >= datetime(?) AND datetime(date) <= datetime(?)
  ORDER BY datetime(date) DESC, id DESC
`);

export const getUsageById = db.prepare(`
  SELECT id, created_at, date, kind, machine, part_name, part_number, qty, unit, used_by, note
  FROM sparepart_usage WHERE id=?
`);

export const listUsageByKind = db.prepare(`
  SELECT id, created_at, date, kind, machine, part_name, part_number, qty, unit, used_by, note
  FROM sparepart_usage
  WHERE datetime(date) >= datetime(?) AND datetime(date) <= datetime(?) AND kind = ?
  ORDER BY datetime(date) DESC, id DESC
`);

export const updateUsage = db.prepare(`
  UPDATE sparepart_usage
  SET date = ?, kind = ?, machine = ?, part_name = ?, part_number = ?, qty = ?, unit = ?, used_by = ?, note = ?
  WHERE id = ?
`);

export const deleteUsage = db.prepare(`
  DELETE FROM sparepart_usage
  WHERE id = ?
`);

export const insertItem = db.prepare(`
  INSERT INTO sparepart_items (part_name, part_number, unit, min_stock, alert_level, storage_location)
  VALUES (?, ?, ?, ?, ?, ?)
`);

export const updateItem = db.prepare(`
  UPDATE sparepart_items
  SET part_name = ?, part_number = ?, unit = ?, min_stock = ?, alert_level = ?, storage_location = ?
  WHERE id = ?
`);

export const listItems = db.prepare(`
  SELECT * FROM sparepart_items
  ORDER BY part_name ASC
`);

export function listItemsWithFilters(options = {}) {
  const {
    search = '',
    unit = '',
    lowStock = null, // true, false, or null
    alertLow = null,
    sortBy = 'part_name',
    sortOrder = 'ASC'
  } = options;

  let whereClauses = [];
  let params = [];

  if (search) {
    whereClauses.push('(part_name LIKE ? OR part_number LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  if (unit) {
    whereClauses.push('unit = ?');
    params.push(unit);
  }

  if (lowStock !== null) {
    if (lowStock) {
      whereClauses.push('current_stock < min_stock');
    } else {
      whereClauses.push('current_stock >= min_stock');
    }
  }

  if (alertLow !== null) {
    if (alertLow) {
      whereClauses.push('current_stock <= alert_level');
    } else {
      whereClauses.push('current_stock > alert_level');
    }
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  // Validate sortBy to prevent SQL injection
  const allowedSortFields = ['part_name', 'part_number', 'unit', 'storage_location', 'current_stock', 'min_stock', 'alert_level'];
  const validSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'part_name';
  const validSortOrder = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  const sql = `
    SELECT * FROM sparepart_items
    ${whereSql}
    ORDER BY ${validSortBy} ${validSortOrder}
  `;

  const stmt = db.prepare(sql);
  return stmt.all(...params);
}

export const getItemById = db.prepare(`
  SELECT * FROM sparepart_items WHERE id = ?
`);

export const deleteItem = db.prepare(`
  DELETE FROM sparepart_items WHERE id = ?
`);

export const getItemByNameAndNumber = db.prepare(`
  SELECT id FROM sparepart_items
  WHERE part_name = ? AND (
    (? IS NULL AND (part_number IS NULL OR TRIM(COALESCE(part_number, '')) = '')) OR
    (? IS NOT NULL AND part_number = ?)
  )
  LIMIT 1
`);

export const getCurrentStock = db.prepare(`
  SELECT current_stock as stock FROM sparepart_items
  WHERE part_name = ? AND (
    (? IS NULL AND (part_number IS NULL OR TRIM(COALESCE(part_number, '')) = '')) OR
    (? IS NOT NULL AND part_number = ?)
  )
  LIMIT 1
`);

export const getItemByName = db.prepare(`
  SELECT id FROM sparepart_items
  WHERE part_name = ?
`);
