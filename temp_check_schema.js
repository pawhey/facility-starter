import db from './server/src/db.js';

const schema = db.prepare("PRAGMA table_info(corrective_items)").all();
console.log('Corrective items schema:', schema);