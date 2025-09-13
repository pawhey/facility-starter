import Database from 'better-sqlite3';
import path from 'path';

const __dirname = import.meta.dirname;
const dbPath = path.join(__dirname, 'dailycheck.db');
const db = new Database(dbPath);

try {
  // Get all tables
  const tables = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name LIKE 'sparepart%'
  `).all();
  
  console.log('Sparepart-related tables:', tables.map(t => t.name).join(', ') || 'None');
  
  // Check schema for sparepart_items if exists
  if (tables.some(t => t.name === 'sparepart_items')) {
    const schema = db.prepare(`
      SELECT sql FROM sqlite_master 
      WHERE type='table' AND name='sparepart_items'
    `).get();
    console.log('\nsparepart_items schema:', schema.sql);
  }
  
  // Check schema for sparepart_usage if exists
  if (tables.some(t => t.name === 'sparepart_usage')) {
    const schema = db.prepare(`
      SELECT sql FROM sqlite_master 
      WHERE type='table' AND name='sparepart_usage'
    `).get();
    console.log('\nsparepart_usage schema:', schema.sql);
  }
  
  // Count rows if tables exist
  if (tables.some(t => t.name === 'sparepart_items')) {
    const count = db.prepare('SELECT COUNT(*) as count FROM sparepart_items').get();
    console.log('\nsparepart_items row count:', count.count);
  }
  
  if (tables.some(t => t.name === 'sparepart_usage')) {
    const count = db.prepare('SELECT COUNT(*) as count FROM sparepart_usage').get();
    console.log('\nsparepart_usage row count:', count.count);
  }
  
} catch (error) {
  console.error('Error checking schema:', error.message);
} finally {
  db.close();
}