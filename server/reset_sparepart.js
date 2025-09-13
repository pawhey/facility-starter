import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dbPath = path.join(__dirname, '../dailycheck.db');
const db = new Database(dbPath);

try {
  // Clear sparepart_usage table
  db.exec('DELETE FROM sparepart_usage');
  
  // Clear sparepart_items table
  db.exec('DELETE FROM sparepart_items');
  
  // Reset auto-increment if needed
  db.exec('DELETE FROM sqlite_sequence WHERE name IN ("sparepart_usage", "sparepart_items")');
  
  console.log('Sparepart database reset successfully.');
} catch (error) {
  console.error('Error resetting database:', error.message);
} finally {
  db.close();
}