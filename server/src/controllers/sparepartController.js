import db from '../db.js';
import dayjs from 'dayjs';
import { getAllConfig } from '../repositories/usersRepo.js';
import jwt from 'jsonwebtoken';
import { insertUsage, listUsage, listUsageByKind, getUsageById, updateUsage, deleteUsage, insertItem as repoInsertItem, updateItem as repoUpdateItem, listItems as repoListItems, listItemsWithFilters, getItemById, getCurrentStock, deleteItem as repoDeleteItem, getItemByName, getItemByNameAndNumber } from '../repositories/sparepartRepo.js';
import { buildSparepartWorkbook } from '../services/sparepartExcelService.js';
import { sendNotification } from '../services/notificationService.js';

export async function createInput(req, res){
  try {
    const body = req.body || {};
    console.log('Sparepart input body:', JSON.stringify(body, null, 2));
    const date = body.date || dayjs().format('YYYY-MM-DD');
    const kind = 'in';
    const machine = body.machine || '';
    const part_name = body.part_name || '';
    const part_number = body.part_number || '';
    const qty = Number(body.qty ?? 0) || 0;
    const unit = body.unit || '';
    const used_by = (body.used_by || req.user?.username || '').toString();
    const note = body.note || '';
    console.log('Input parsed: part_name=', part_name, 'kind=', kind, 'qty=', qty, 'part_number=', part_number);
    if (!part_name || !qty) return res.status(400).json({ error: 'part_name and qty are required' });

    const normalizedPn = (part_number || '').trim() === '' ? null : part_number;
    console.log('normalizedPn:', normalizedPn);
    let itemRow = getItemByNameAndNumber.get(part_name, normalizedPn, normalizedPn, normalizedPn);
    console.log('Item row from get:', itemRow);
    if (!itemRow) {
      // Create new item for input
      try {
        console.log('Attempting to insert new item for input');
        const minStock = Number(body.min_stock ?? 0) || 0;
        const storageLocation = body.storage_location || '';
        const info = repoInsertItem.run(part_name, normalizedPn, unit, minStock, 0, storageLocation);
        itemRow = { id: info.lastInsertRowid };
        console.log('Inserted item id:', itemRow.id);
      } catch (e) {
        console.error('Insert error:', e);
        if (e.code === 'SQLITE_CONSTRAINT') {
          // Duplicate exists, fetch it
          console.log('Constraint error, fetching existing');
          itemRow = getItemByNameAndNumber.get(part_name, normalizedPn, normalizedPn, normalizedPn);
          if (!itemRow) {
            console.log('Still no item after fetch');
            return res.status(400).json({ error: 'Failed to create or find item' });
          }
          console.log('Found existing item:', itemRow);
        } else {
          console.error('Unexpected insert error:', e);
          throw new Error(`Failed to insert item: ${e.message}`);
        }
      }
    }

    const itemId = itemRow.id;
    console.log('Item ID for stock update:', itemId);
    const updateStock = db.prepare('UPDATE sparepart_items SET current_stock = current_stock + ? WHERE id = ?');
    const stockResult = updateStock.run(qty, itemId);
    console.log('Stock update result:', stockResult);
    console.log('Updated stock for in:', qty);
    
    console.log('Inserting usage for input');
    const info = insertUsage.run(date, kind, machine, part_name, part_number, qty, unit, used_by, note);
    const usageId = info.lastInsertRowid;
    console.log('Inserted usage id:', usageId);

    // broadcast new record via SSE
    try {
      const row = getUsageById.get(usageId);
      broadcastSparepart(row);
    } catch (e) {
      console.error('Broadcast error:', e);
    }

    res.json({ ok: true, id: usageId });
  } catch (error) {
    console.error('createInput error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message, stack: error.stack });
  }
}

export async function createOutput(req, res){
  try {
    const body = req.body || {};
    console.log('Sparepart output body:', JSON.stringify(body, null, 2));
    const date = body.date || dayjs().format('YYYY-MM-DD');
    const kind = 'out';
    const machine = body.machine || '';
    const part_name = body.part_name || '';
    const part_number = body.part_number || '';
    const qty = Number(body.qty ?? 0) || 0;
    const unit = body.unit || '';
    const used_by = (body.used_by || req.user?.username || '').toString();
    const note = body.note || '';
    console.log('Output parsed: part_name=', part_name, 'kind=', kind, 'qty=', qty, 'part_number=', part_number);
    if (!part_name || !qty) return res.status(400).json({ error: 'part_name and qty are required' });

    const normalizedPn = (part_number || '').trim() === '' ? null : part_number;
    console.log('normalizedPn:', normalizedPn);
    let itemRow = getItemByNameAndNumber.get(part_name, normalizedPn, normalizedPn, normalizedPn);
    console.log('Item row from get:', itemRow);
    if (!itemRow) {
      console.log('No item found for output');
      return res.status(400).json({ error: 'Item not found in database' });
    }

    // Check stock for out
    const stockRow = getCurrentStock.get(part_name, normalizedPn, normalizedPn, normalizedPn);
    const current_stock = stockRow ? stockRow.stock : 0;
    console.log('Current stock:', current_stock);
    if (current_stock < qty) {
      return res.status(400).json({ error: `Insufficient stock. Current stock: ${current_stock}, requested: ${qty}` });
    }

    const itemId = itemRow.id;
    console.log('Item ID for usage insert:', itemId);
    console.log('Inserting usage for output');
    const info = insertUsage.run(date, kind, machine, part_name, part_number, qty, unit, used_by, note);
    const usageId = info.lastInsertRowid;
    console.log('Inserted usage id:', usageId);

    // Update stock for out
    const updateStock = db.prepare('UPDATE sparepart_items SET current_stock = current_stock - ? WHERE id = ?');
    const stockUpdateResult = updateStock.run(qty, itemId);
    console.log('Stock update result:', stockUpdateResult);
    console.log('Updated stock for out:', -qty);

    // Check for alert threshold
    const itemAfter = getItemById.get(itemId);
    const newStock = itemAfter.current_stock;
    const alertLevel = itemAfter.alert_level || 0;
    const previousStock = newStock + qty;
    if (previousStock > alertLevel && newStock <= alertLevel) {
      console.log('Alert threshold crossed for item:', part_name);
      await sendLowStockAlert(itemAfter, newStock);
    }

    // Send WhatsApp notification for usage
    try {
      const item = getItemById.get(itemId);
      if (item) {
        await sendSparepartUsageAlert(item, qty, 'out');
      }
    } catch (e) {
      console.error('Usage notification error:', e);
    }

    // broadcast new record via SSE
    try {
      const row = getUsageById.get(usageId);
      broadcastSparepart(row);
    } catch (e) {
      console.error('Broadcast error:', e);
    }

    res.json({ ok: true, id: usageId });
  } catch (error) {
    console.error('createOutput error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message, stack: error.stack });
  }
}

export function create(req, res){
  // Legacy endpoint, redirect to appropriate based on kind
  const body = req.body || {};
  const kind = (body.kind === 'in' || body.kind === 'out') ? body.kind : 'out';
  if (kind === 'in') {
    return createInput(req, res);
  } else {
    return createOutput(req, res);
  }
}


export function list(req, res){
  const from = req.query.from ? dayjs(req.query.from).startOf('day') : dayjs().startOf('day');
  const to = req.query.to ? dayjs(req.query.to).endOf('day') : dayjs().endOf('day');
  const t = (req.query.type || '').toString().toLowerCase();
  const rows = (t === 'in' || t === 'out')
    ? listUsageByKind.all(from.format('YYYY-MM-DD'), to.format('YYYY-MM-DD'), t)
    : listUsage.all(from.format('YYYY-MM-DD'), to.format('YYYY-MM-DD'));
  res.json({ from: from.toISOString(), to: to.toISOString(), data: rows });
}

export function listItems(req, res) {
  const query = req.query;

  // Check if any filters are provided
  const hasFilters = query.search || query.unit || query.lowStock !== undefined || query.alertLow !== undefined || query.sortBy || query.sortOrder;

  let items;
  if (hasFilters) {
    const options = {
      search: query.search || '',
      unit: query.unit || '',
      lowStock: query.lowStock === 'true' ? true : query.lowStock === 'false' ? false : null,
      alertLow: query.alertLow === 'true' ? true : query.alertLow === 'false' ? false : null,
      sortBy: query.sortBy || 'part_name',
      sortOrder: query.sortOrder || 'ASC'
    };
    items = listItemsWithFilters(options);
  } else {
    items = repoListItems.all();
  }

  const enhancedItems = items.map(item => ({
    ...item,
    low_stock: item.current_stock < item.min_stock,
    alert_low: item.current_stock <= (item.alert_level || 0)
  }));
  res.json(enhancedItems);
}

export function update(req, res) {
  const id = Number(req.params.id || 0);
  if (!id) return res.status(400).json({ error: 'Invalid id' });

  const body = req.body || {};
  const date = body.date || dayjs().format('YYYY-MM-DD');
  const kind = (body.kind === 'in' || body.kind === 'out') ? body.kind : 'out';
  const machine = body.machine || '';
  const part_name = body.part_name || '';
  const part_number = body.part_number || '';
  const qty = Number(body.qty ?? 0) || 0;
  const unit = body.unit || '';
  const used_by = (body.used_by || req.user?.username || '').toString();
  const note = body.note || '';
  if (!part_name || !qty) return res.status(400).json({ error: 'part_name and qty are required' });

  // Get the item
  const normalizedPn = (part_number || '').trim() === '' ? null : part_number;
  let itemRow = getItemByNameAndNumber.get(part_name, normalizedPn, normalizedPn, normalizedPn);
  if (!itemRow && kind === 'in') {
    // Create new item for input
    try {
      const minStock = Number(body.min_stock ?? 0) || 0;
      const storageLocation = body.storage_location || '';
      const info = repoInsertItem.run(part_name, normalizedPn, unit, minStock, 0, storageLocation);
      itemRow = { id: info.lastInsertRowid };
    } catch (e) {
      if (e.code === 'SQLITE_CONSTRAINT') {
        // Duplicate exists, fetch it
        itemRow = getItemByNameAndNumber.get(part_name, normalizedPn, normalizedPn, normalizedPn);
        if (!itemRow) {
          return res.status(400).json({ error: 'Failed to create or find item' });
        }
      } else {
        throw e;
      }
    }
  } else if (!itemRow) {
    return res.status(400).json({ error: 'Item not found in database' });
  }

  // Get original kind and qty for stock adjustment
  const originalRow = getUsageById.get(id);
  if (!originalRow) {
    return res.status(404).json({ error: 'Record not found' });
  }
  const originalKind = originalRow.kind;
  const originalQty = originalRow.qty;

  // Check stock if out
  if (kind === 'out') {
    const stockRow = getCurrentStock.get(part_name, normalizedPn, normalizedPn, normalizedPn);
    const current_stock = stockRow ? stockRow.stock : 0;
    if (current_stock < qty) {
      return res.status(400).json({ error: `Insufficient stock. Current stock: ${current_stock}, requested: ${qty}` });
    }
  }

  const itemId = itemRow.id;

  // Get original item for stock adjustment
  const originalNormalizedPn = (originalRow.part_number || '').trim() === '' ? null : originalRow.part_number;
  const originalItemRow = getItemByNameAndNumber.get(originalRow.part_name, originalNormalizedPn, originalNormalizedPn, originalNormalizedPn);
  const originalItemId = originalItemRow ? originalItemRow.id : null;

  // Adjust stock: revert original, apply new
  const originalDelta = originalKind === 'in' ? -originalQty : originalQty;
  if (originalItemId) {
    const revertStock = db.prepare('UPDATE sparepart_items SET current_stock = current_stock + ? WHERE id = ?');
    revertStock.run(originalDelta, originalItemId);
  }

  const newDelta = kind === 'in' ? qty : -qty;
  const applyStock = db.prepare('UPDATE sparepart_items SET current_stock = current_stock + ? WHERE id = ?');
  applyStock.run(newDelta, itemId);

  const info = updateUsage.run(date, kind, machine, part_name, part_number, qty, unit, used_by, note, id);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Record not found' });
  }
  res.json({ ok: true });
}

export function remove(req, res) {
  const id = Number(req.params.id || 0);
  if (!id) return res.status(400).json({ error: 'Invalid id' });
  const info = deleteUsage.run(id);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Record not found' });
  }
  res.json({ ok: true });
}

export async function createItem(req, res) {
  const body = req.body || {};
  const part_name = body.part_name || '';
  const part_number = body.part_number || '';
  const unit = body.unit || '';
  const min_stock = Number(body.min_stock ?? 0) || 0;
  const alert_level = Number(body.alert_level ?? 0) || 0;
  const storage_location = body.storage_location || '';
  if (!part_name) return res.status(400).json({ error: 'part_name is required' });
  try {
    const pn = part_number || null;
    const info = repoInsertItem.run(part_name, pn, unit, min_stock, alert_level, storage_location);
    const newId = info.lastInsertRowid;
    const newItem = getItemById.get(newId);
    await sendLowStockAlert(newItem, newItem.current_stock); // Check initial if low
    res.json({ ok: true, id: newId });
  } catch (e) {
    if (e.code === 'SQLITE_CONSTRAINT') {
      return res.status(400).json({ error: 'Item with this part_name and part_number already exists' });
    }
    return res.status(500).json({ error: 'Failed to create item' });
  }
}

export async function updateItem(req, res) {
  const id = Number(req.params.id || 0);
  if (!id) return res.status(400).json({ error: 'Invalid id' });
  const body = req.body || {};
  const part_name = body.part_name || '';
  const part_number = body.part_number || '';
  const unit = body.unit || '';
  const min_stock = Number(body.min_stock ?? 0) || 0;
  const alert_level = Number(body.alert_level ?? 0) || 0;
  const storage_location = body.storage_location || '';
  if (!part_name) return res.status(400).json({ error: 'part_name is required' });
  try {
    const pn = part_number || null;
    const info = repoUpdateItem.run(part_name, pn, unit, min_stock, alert_level, storage_location, id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    const updatedItem = getItemById.get(id);
    if (updatedItem.current_stock <= alert_level) {
      await sendLowStockAlert(updatedItem, updatedItem.current_stock);
    }
    res.json({ ok: true });
  } catch (e) {
    if (e.code === 'SQLITE_CONSTRAINT') {
      return res.status(400).json({ error: 'Item with this part_name and part_number already exists' });
    }
    return res.status(500).json({ error: 'Failed to update item' });
  }
}

export function removeItem(req, res) {
  const id = Number(req.params.id || 0);
  if (!id) return res.status(400).json({ error: 'Invalid id' });
  const info = repoDeleteItem.run(id);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Item not found' });
  }
  res.json({ ok: true });
}

export function getStock(req, res) {
  const part_name = (req.query.part_name || '').toString();
  const part_number = (req.query.part_number || '').toString();
  if (!part_name) return res.status(400).json({ error: 'part_name is required' });
  const pn = (part_number || '').trim() === '' ? null : part_number;
  const stockRow = getCurrentStock.get(part_name, pn, pn, pn);
  const current_stock = stockRow ? stockRow.stock : 0;
  res.json({ current_stock });
}

// Manual notification send
export async function sendManualNotification(req, res) {
  try {
    const from = req.body.from ? dayjs(req.body.from).startOf('day') : dayjs().startOf('day');
    const to = req.body.to ? dayjs(req.body.to).endOf('day') : dayjs().endOf('day');
    const type = (req.body.type || 'all').toString().toLowerCase();

    // Get items that need notification (low stock or based on criteria)
    const items = repoListItems.all();
    let itemsToNotify = [];

    if (type === 'low_stock') {
      // Only low stock items
      itemsToNotify = items.filter(item => item.current_stock <= (item.alert_level || 0));
    } else if (type === 'all') {
      // All items with current stock info
      itemsToNotify = items.filter(item => item.current_stock > 0);
    } else {
      // Based on date range - get items that had activity in the date range
      const usageRows = type === 'out' ? listUsageByKind.all(from.format('YYYY-MM-DD'), to.format('YYYY-MM-DD'), 'out') :
                        type === 'in' ? listUsageByKind.all(from.format('YYYY-MM-DD'), to.format('YYYY-MM-DD'), 'in') :
                        listUsage.all(from.format('YYYY-MM-DD'), to.format('YYYY-MM-DD'));

      // Get unique part names from usage
      const partNames = [...new Set(usageRows.map(row => row.part_name))];
      itemsToNotify = items.filter(item => partNames.includes(item.part_name));
    }

    let sentCount = 0;
    for (const item of itemsToNotify) {
      try {
        const configs = getAllConfig.all();
        const config = {};
        configs.forEach(c => config[c.key] = c.value);

        const message = buildSparepartText(item, item.current_stock, 'manual');

        const subject = `Manual Notification: ${item.part_name}`;

        await sendNotification({
          email: config.admin_email || process.env.ADMIN_EMAIL,
          phone: config.admin_phone || process.env.ADMIN_PHONE,
          subject,
          message,
        });

        sentCount++;
      } catch (error) {
        console.error('Failed to send manual notification for item:', item.part_name, error);
      }
    }

    res.json({ ok: true, sent: sentCount, total: itemsToNotify.length });
  } catch (error) {
    console.error('Manual notification error:', error);
    res.status(500).json({ error: 'Failed to send manual notifications', details: error.message });
  }
}

// Excel export
export async function exportXlsx(req, res){
  const from = req.query.from ? dayjs(req.query.from).startOf('day') : dayjs().startOf('day');
  const to = req.query.to ? dayjs(req.query.to).endOf('day') : dayjs().endOf('day');
  const t = (req.query.type || '').toString().toLowerCase();

  let rows;
    if (t === 'out') {
      rows = listUsageByKind.all(from.format('YYYY-MM-DD'), to.format('YYYY-MM-DD'), 'out');
    } else if (t === 'in') {
      rows = listUsageByKind.all(from.format('YYYY-MM-DD'), to.format('YYYY-MM-DD'), 'in');
    } else { // 'all'
      rows = listUsage.all(from.format('YYYY-MM-DD'), to.format('YYYY-MM-DD'));
    }

  const wb = await buildSparepartWorkbook({ from, to, rows });
  const buf = await wb.xlsx.writeBuffer();
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="sparepart_usage_${from.format('YYYYMMDD')}-${to.format('YYYYMMDD')}.xlsx"`);
  res.send(Buffer.from(buf));
}

// SSE real-time stream
const clients = new Set();
const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

export function stream(req, res){
  // Auth via token query param for SSE
  const token = (req.query.token || '').toString();
  try {
    if (!token) throw new Error('no token');
    req.user = jwt.verify(token, SECRET);
  } catch {
    return res.status(401).end();
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  res.write(`event: ping\n`);
  res.write(`data: ok\n\n`);

  clients.add(res);
  req.on('close', () => { clients.delete(res); });
}

function buildSparepartText(item, currentStock, action = 'low_stock') {
  const lines = [];
  const date = new Date().toISOString().slice(0, 10);

  // Header
  lines.push(`SPAREPART ALERT - ${date.toUpperCase()}`);

  // Item details
  lines.push(`Part Name: ${item.part_name || '-'}`);
  if (item.part_number) lines.push(`Part Number: ${item.part_number}`);
  lines.push(`Unit: ${item.unit || '-'}`);
  if (item.storage_location) lines.push(`Storage Location: ${item.storage_location}`);

  // Stock analysis
  const minStock = item.min_stock || 0;
  const alertLevel = item.alert_level || 0;

  // Determine status with clear logic
  let status = '✅ NORMAL';
  let priority = 'LOW';

  if (currentStock <= minStock) {
    status = '🚨 CRITICAL: BELOW MIN STOCK';
    priority = 'CRITICAL';
  } else if (currentStock <= alertLevel) {
    status = '❌ LOW STOCK: BELOW ALERT LEVEL';
    priority = 'HIGH';
  } else if (currentStock <= alertLevel * 1.2) {
    status = '⚠️ NEAR LOW: APPROACHING ALERT';
    priority = 'MEDIUM';
  }

  lines.push(`Status: ${status}`);
  lines.push(`Current Stock: ${currentStock} ${item.unit || ''}`);
  lines.push(`Min Stock: ${minStock} ${item.unit || ''}`);
  lines.push(`Alert Level: ${alertLevel} ${item.unit || ''}`);

  // Stock health indicator
  const stockHealth = currentStock > 0 ? ((currentStock - minStock) / (alertLevel - minStock + 1)) * 100 : 0;
  const healthStatus = stockHealth > 100 ? 'EXCELLENT' : stockHealth > 50 ? 'GOOD' : stockHealth > 0 ? 'LOW' : 'CRITICAL';
  lines.push(`Stock Health: ${healthStatus} (${Math.max(0, Math.round(stockHealth))}%)`);

  // Action needed based on priority
  lines.push('');
  if (priority === 'CRITICAL') {
    lines.push('🚨 URGENT ACTION REQUIRED:');
    lines.push('- Stock is below minimum level');
    lines.push('- Immediate restocking needed');
    lines.push('- Production may be affected');
  } else if (priority === 'HIGH') {
    lines.push('❌ ACTION REQUIRED:');
    lines.push('- Stock is below alert level');
    lines.push('- Plan restocking soon');
    lines.push('- Monitor usage closely');
  } else if (priority === 'MEDIUM') {
    lines.push('⚠️ MONITOR REQUIRED:');
    lines.push('- Stock is approaching alert level');
    lines.push('- Keep track of usage');
    lines.push('- Prepare restocking plan');
  } else {
    lines.push('✅ STOCK NORMAL:');
    lines.push('- Stock level is adequate');
    lines.push('- Continue normal monitoring');
  }

  // Additional context based on action
  if (action === 'usage') {
    lines.push('');
    lines.push('📦 RECENT ACTIVITY: Sparepart has been used');
  } else if (action === 'manual') {
    lines.push('');
    lines.push('📋 MANUAL CHECK: Stock level verification');
  }

  return lines.join('\n');
}

async function sendLowStockAlert(item, currentStock) {
  try {
    const configs = getAllConfig.all();
    const config = {};
    configs.forEach(c => config[c.key] = c.value);

    const message = buildSparepartText(item, currentStock, 'low_stock');
    const subject = 'Low Stock Alert - Sparepart';

    await sendNotification({
      email: config.admin_email || process.env.ADMIN_EMAIL,
      phone: config.admin_phone || process.env.ADMIN_PHONE,
      subject,
      message,
    });
  } catch (error) {
    console.error('Failed to send low stock alert:', error);
  }
}

async function sendSparepartUsageAlert(item, qty, kind) {
  try {
    const configs = getAllConfig.all();
    const config = {};
    configs.forEach(c => config[c.key] = c.value);

    const currentStock = item.current_stock;
    const message = buildSparepartText(item, currentStock, 'usage');
    const subject = `Sparepart ${kind.toUpperCase()}: ${item.part_name}`;

    await sendNotification({
      email: config.admin_email || process.env.ADMIN_EMAIL,
      phone: config.admin_phone || process.env.ADMIN_PHONE,
      subject,
      message,
    });
  } catch (error) {
    console.error('Failed to send sparepart usage alert:', error);
  }
}

function broadcastSparepart(payload){
  const data = `data: ${JSON.stringify(payload)}\n\n`;
  for (const c of clients) {
    try { c.write(data); } catch {}
  }
}
