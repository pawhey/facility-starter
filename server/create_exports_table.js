import db from './src/db.js';

console.log('Creating exports table...');

db.exec(`
  CREATE TABLE IF NOT EXISTS exports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    filter TEXT,
    data TEXT NOT NULL,
    filename TEXT NOT NULL,
    title TEXT NOT NULL,
    created_by INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
  )
`);

console.log('Exports table created successfully!');