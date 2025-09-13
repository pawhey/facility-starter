import db from './server/src/db.js';

const users = db.prepare('SELECT id, username, role, password_hash FROM users').all();
console.log('Users:', users);