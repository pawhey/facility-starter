import Database from 'better-sqlite3';
const db = new Database('dailycheck.db');

// Add column if not exists
try {
  db.exec('ALTER TABLE sparepart_items ADD COLUMN current_stock INTEGER DEFAULT 0');
  console.log('Added current_stock column');
} catch (e) {
  if (e.message.includes('duplicate column name')) {
    console.log('current_stock column already exists');
  } else {
    throw e;
  }
}

// Prepare statements
const listItemsStmt = db.prepare('SELECT * FROM sparepart_items');
const getCurrentStockStmt = db.prepare(`
  SELECT
    (COALESCE(SUM(CASE WHEN kind='in' THEN qty ELSE 0 END), 0) -
     COALESCE(SUM(CASE WHEN kind='out' THEN qty ELSE 0 END), 0)) as stock
  FROM sparepart_usage
  WHERE part_name = ? AND (part_number = ? OR (part_number IS NULL AND ? IS NULL))
`);
const updateStockStmt = db.prepare('UPDATE sparepart_items SET current_stock = ? WHERE id = ?');

// Migrate for each item
const items = listItemsStmt.all();
for (const item of items) {
  const pn = item.part_number || null;
  const stockRow = getCurrentStockStmt.get(item.part_name, pn, pn);
  const initialStock = stockRow ? stockRow.stock : 0;
  updateStockStmt.run(initialStock, item.id);
  console.log(`Set initial stock for ${item.part_name} (${item.part_number || 'null'}): ${initialStock}`);
}

console.log('Migration completed');
db.close();