import db from './src/db.js';

const forms = db.prepare('SELECT * FROM forms').all();
console.log('Forms:');
forms.forEach(f => console.log(f));