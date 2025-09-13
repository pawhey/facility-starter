import Database from 'better-sqlite3';
const db = new Database('./dailycheck.db');

const cols = db.prepare(`PRAGMA table_info(forms)`).all();
console.log('Forms columns:', cols.map(c => c.name));

const forms = db.prepare('SELECT * FROM forms').all();
console.log('All forms:', forms);

const machines = db.prepare('SELECT * FROM machines').all();
console.log('Machines count:', machines.length);
console.log('Machines with form_id:', machines.filter(m => m.form_id).length);

const query = db.prepare(`SELECT m.area, GROUP_CONCAT(f.name, ', ') as forms FROM forms f JOIN machines m ON f.id = m.form_id WHERE f.type = 'daily' GROUP BY m.area`);
const results = query.all();
console.log('Daily forms grouped by area:');
results.forEach(row => console.log(`${row.area}: ${row.forms}`));