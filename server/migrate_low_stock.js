import Database from 'better-sqlite3';
const db = new Database('dailycheck.db');

// Add column if not exists
try {
  db.exec('ALTER TABLE sparepart_items ADD COLUMN low_stock BOOLEAN DEFAULT 0');
  console.log('Added low_stock column');
} catch (e) {
  if (e.message.includes('duplicate column name')) {
    console.log('low_stock column already exists');
  } else {
    throw e;
  }
}

// Update initial values
const updateLowStockStmt = db.prepare('UPDATE sparepart_items SET low_stock = (current_stock < min_stock)');
updateLowStockStmt.run();

const items = db.prepare('SELECT * FROM sparepart_items').all();
console.log('Updated low_stock for items:', items.map(item => ({ part_name: item.part_name, current_stock: item.current_stock, min_stock: item.min_stock, low_stock: item.low_stock })));

console.log('Migration completed');
db.close();