const db = require('../config/database');

// Create a new user in the database
const createUser = (username, password) => {
  const stmt = db.prepare('INSERT INTO users (username, password) VALUES (?, ?)');
  return stmt.run(username, password);
};

// Find a user by their username
const findUserByUsername = (username) => {
  const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
  return stmt.get(username);
};

module.exports = {
  createUser,
  findUserByUsername,
};