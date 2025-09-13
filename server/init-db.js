const db = require('./config/database');

const createUsersTable = () => {
  const query = `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL
    )
  `;
  db.exec(query);
  console.log('Users table created successfully');
};

createUsersTable();

// Close the database connection
db.close();