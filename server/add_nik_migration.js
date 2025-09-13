import db from './src/db.js';

try {
  db.exec(`ALTER TABLE users ADD COLUMN nik TEXT`);
  console.log('Added nik column to users table.');
  db.exec(`CREATE UNIQUE INDEX idx_users_nik ON users(nik)`);
  console.log('Created UNIQUE index on nik column.');
} catch (e) {
  console.error('Failed to add nik column or index:', e.message);
}