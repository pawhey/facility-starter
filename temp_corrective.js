import db from './server/src/db.js';

const cor = db.prepare('SELECT * FROM corrective').all();
console.log('Corrective:', cor);