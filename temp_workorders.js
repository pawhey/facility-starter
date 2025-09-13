import db from './server/src/db.js';

const wos = db.prepare('SELECT * FROM work_orders').all();
console.log('Work Orders:', wos);