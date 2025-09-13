import Database from 'better-sqlite3';
const db = new Database('./dailycheck.db');

db.prepare("UPDATE app_config SET value = '587' WHERE key = 'email_port'").run();
console.log('Updated email_port to 587');
db.close();