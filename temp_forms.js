import db from './server/src/db.js';

const forms = db.prepare('SELECT * FROM forms').all();
console.log('Forms:', forms);