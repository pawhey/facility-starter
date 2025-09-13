import Database from 'better-sqlite3';
const db = new Database('./dailycheck.db');

db.prepare("UPDATE app_config SET value = '465' WHERE key = 'email_port'").run();
console.log('Updated email_port to 465');
db.close();