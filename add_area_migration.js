import db from './server/src/db.js';

db.exec(`ALTER TABLE forms ADD COLUMN area TEXT DEFAULT 'UTILITY';`);

console.log('Area column added to forms table');