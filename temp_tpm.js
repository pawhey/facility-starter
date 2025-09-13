import db from './server/src/db.js';

const tpms = db.prepare('SELECT * FROM tpm_assignments').all();
console.log('TPM Assignments:', tpms);