import db from './src/db.js';
import { getSubmissionRowsWithStatus } from './src/repositories/submissionsRepo.js';

console.log('Testing export functionality with new features...');

// Check available forms
const forms = db.prepare('SELECT id, name, type FROM forms').all();
console.log('Available forms:', forms);

// Check if there are any submissions
const submissions = db.prepare('SELECT COUNT(*) as count FROM submissions').get();
console.log(`Total submissions: ${submissions.count}`);

// Test the new getSubmissionRowsWithStatus query
const tpmForm = forms.find(f => f.type === 'tpm');
if (tpmForm) {
  console.log(`Testing TPM form: ${tpmForm.name} (ID: ${tpmForm.id})`);

  // Test with approved only (should work like before)
  const approvedRows = db.prepare(`
    SELECT s.id, s.submitted_at, s.submitted_by, s.note, s.schedule, s.machine_id, s.approved,
           m.name as machine_name, m.area as machine_area,
           f.field_key, f.label, f.type, f.unit, f.min, f.max,
           vm.value
    FROM submissions s
    LEFT JOIN machines m ON m.id = s.machine_id
    JOIN values_map vm ON vm.submission_id = s.id
    JOIN fields f ON f.id = vm.field_id
    WHERE s.form_id = ? AND s.submitted_at >= ? AND s.submitted_at < ? AND s.approved=1
    ORDER BY s.submitted_at DESC, f.order_index ASC
  `).all(tpmForm.id, '2025-08-01T00:00:00.000Z', '2025-10-01T00:00:00.000Z');

  console.log(`Approved submissions for TPM form: ${approvedRows.length}`);

  // Test with all submissions (new functionality)
  const allRows = db.prepare(`
    SELECT s.id, s.submitted_at, s.submitted_by, s.note, s.schedule, s.machine_id, s.approved,
           m.name as machine_name, m.area as machine_area,
           f.field_key, f.label, f.type, f.unit, f.min, f.max,
           vm.value
    FROM submissions s
    LEFT JOIN machines m ON m.id = s.machine_id
    JOIN values_map vm ON vm.submission_id = s.id
    JOIN fields f ON f.id = vm.field_id
    WHERE s.form_id = ? AND s.submitted_at >= ? AND s.submitted_at < ?
    ORDER BY s.submitted_at DESC, f.order_index ASC
  `).all(tpmForm.id, '2025-08-01T00:00:00.000Z', '2025-10-01T00:00:00.000Z');

  console.log(`All submissions for TPM form: ${allRows.length}`);

  // Check if approved field is included
  if (allRows.length > 0) {
    console.log('Sample row with approved field:', {
      id: allRows[0].id,
      submitted_at: allRows[0].submitted_at,
      approved: allRows[0].approved
    });
  }
}

// Test export generation
const testExport = {
  type: 'tpm',
  filter: JSON.stringify({ area: '', includeUnapproved: true }),
  created_by: 1,
  data: JSON.stringify([{ test: 'data' }]),
  filename: 'test_tpm_export_with_unapproved',
  title: 'Test TPM Export with Unapproved'
};

const result = db.prepare(`
  INSERT INTO exports (type, filter, created_by, data, filename, title)
  VALUES (?, ?, ?, ?, ?, ?)
`).run(
  testExport.type,
  testExport.filter,
  testExport.created_by,
  testExport.data,
  testExport.filename,
  testExport.title
);

console.log('Test TPM export created with ID:', result.lastInsertRowid);

// Check exports
const exports = db.prepare('SELECT * FROM exports ORDER BY id DESC LIMIT 5').all();
console.log('Recent exports:', exports);