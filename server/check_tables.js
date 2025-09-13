import db from './src/db.js';

console.log('Available tables:');
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
tables.forEach(table => {
  console.log(`- ${table.name}`);
});

console.log('\nChecking exports table:');
try {
  const exports = db.prepare('SELECT COUNT(*) as count FROM exports').get();
  console.log(`Exports table has ${exports.count} records`);
} catch (e) {
  console.log('Exports table does not exist or is empty');
}

console.log('\nChecking forms table:');
try {
  const forms = db.prepare('SELECT COUNT(*) as count FROM forms').get();
  console.log(`Forms table has ${forms.count} records`);
} catch (e) {
  console.log('Forms table does not exist or is empty');
}