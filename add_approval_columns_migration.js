import db from './server/src/db.js';

console.log('Adding approval columns to corrective_items table...');

try {
  // Add approval_status column with ENUM-like constraint (SQLite doesn't have ENUM, so TEXT with CHECK)
  db.exec(`
    ALTER TABLE corrective_items ADD COLUMN approval_status TEXT DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected'));
  `);
  console.log('Added approval_status column');
} catch (e) {
  console.log('approval_status column may already exist:', e.message);
}

try {
  db.exec(`
    ALTER TABLE corrective_items ADD COLUMN approved_by TEXT;
  `);
  console.log('Added approved_by column');
} catch (e) {
  console.log('approved_by column may already exist:', e.message);
}

try {
  db.exec(`
    ALTER TABLE corrective_items ADD COLUMN approved_at TEXT;
  `);
  console.log('Added approved_at column');
} catch (e) {
  console.log('approved_at column may already exist:', e.message);
}

try {
  db.exec(`
    ALTER TABLE corrective_items ADD COLUMN approval_note TEXT;
  `);
  console.log('Added approval_note column');
} catch (e) {
  console.log('approval_note column may already exist:', e.message);
}

console.log('Migration completed.');