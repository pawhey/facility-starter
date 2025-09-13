import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';


const DB_PATH = process.env.DB_PATH || './dailycheck.db';
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');


db.exec(`
CREATE TABLE IF NOT EXISTS forms (
id INTEGER PRIMARY KEY AUTOINCREMENT,
name TEXT NOT NULL,
description TEXT,
type TEXT NOT NULL DEFAULT 'daily',
schedule_options TEXT,
created_at TEXT NOT NULL DEFAULT (datetime('now'))
);


CREATE TABLE IF NOT EXISTS fields (
id INTEGER PRIMARY KEY AUTOINCREMENT,
form_id INTEGER NOT NULL,
field_key TEXT NOT NULL,
label TEXT NOT NULL,
type TEXT NOT NULL,
required INTEGER NOT NULL DEFAULT 0,
unit TEXT,
min REAL,
max REAL,
options TEXT,
order_index INTEGER NOT NULL DEFAULT 0,
archived INTEGER NOT NULL DEFAULT 0,
FOREIGN KEY(form_id) REFERENCES forms(id)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_fields_form_key ON fields(form_id, field_key);


CREATE TABLE IF NOT EXISTS submissions (
id INTEGER PRIMARY KEY AUTOINCREMENT,
form_id INTEGER NOT NULL,
machine_id INTEGER NOT NULL,
submitted_at TEXT NOT NULL,
submitted_by TEXT,
note TEXT,
schedule TEXT,
approved INTEGER NOT NULL DEFAULT 0,
approved_by TEXT,
approved_at TEXT,
FOREIGN KEY(form_id) REFERENCES forms(id),
FOREIGN KEY(machine_id) REFERENCES machines(id)
);


CREATE TABLE IF NOT EXISTS values_map (
id INTEGER PRIMARY KEY AUTOINCREMENT,
submission_id INTEGER NOT NULL,
field_id INTEGER NOT NULL,
value TEXT,
FOREIGN KEY(submission_id) REFERENCES submissions(id),
FOREIGN KEY(field_id) REFERENCES fields(id)
);

-- users
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  nik TEXT UNIQUE,
  role TEXT NOT NULL CHECK(role IN ('admin','operator')),
  password_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
 );
 CREATE TABLE IF NOT EXISTS login_logs (
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   user_id INTEGER,
   username TEXT NOT NULL,
   login_time TEXT NOT NULL DEFAULT (datetime('now')),
   ip_address TEXT,
   success INTEGER NOT NULL DEFAULT 0,
   action TEXT DEFAULT 'login',
   FOREIGN KEY(user_id) REFERENCES users(id)
 );
 CREATE INDEX IF NOT EXISTS idx_login_logs_time ON login_logs(login_time);
 `);
try { db.exec(`ALTER TABLE login_logs ADD COLUMN action TEXT DEFAULT 'login'`); } catch (_) {}

// try to add password_hash if upgrading from earlier schema
try { db.exec(`ALTER TABLE users ADD COLUMN password_hash TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE forms ADD COLUMN type TEXT NOT NULL DEFAULT 'daily'`); } catch (_) {}
try { db.exec(`ALTER TABLE forms ADD COLUMN schedule_options TEXT`); } catch (_) {}

// machines catalog
db.exec(`
CREATE TABLE IF NOT EXISTS machines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  area TEXT NOT NULL,
  description TEXT,
  form_id INTEGER,
  photo_url TEXT,
  manual_url TEXT,
  wi_url TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY(form_id) REFERENCES forms(id)
);
CREATE INDEX IF NOT EXISTS idx_machines_area ON machines(area);
`);
// migration attempts for existing DBs
try { db.exec(`ALTER TABLE machines ADD COLUMN description TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE machines ADD COLUMN form_id INTEGER`); } catch (_) {}
try { db.exec(`ALTER TABLE machines ADD COLUMN photo_url TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE machines ADD COLUMN manual_url TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE machines ADD COLUMN wi_url TEXT`); } catch (_) {}
// submissions migration
try { db.exec(`ALTER TABLE submissions ADD COLUMN schedule TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE submissions ADD COLUMN machine_id INTEGER`); } catch (_) {}
try { db.exec(`ALTER TABLE submissions ADD COLUMN approved INTEGER NOT NULL DEFAULT 0`); } catch (_) {}
try { db.exec(`ALTER TABLE submissions ADD COLUMN approved_by TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE submissions ADD COLUMN approved_at TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE machines ADD COLUMN order_index INTEGER NOT NULL DEFAULT 0`); } catch (_) {}

// Migration: Set default machine_id for existing daily submissions if possible
try {
  db.exec(`
    -- Create a mapping of common form names to machine names for migration
    UPDATE submissions
    SET machine_id = (
      SELECT m.id
      FROM machines m
      WHERE m.name LIKE '%' || (
        SELECT f.name
        FROM forms f
        WHERE f.id = submissions.form_id
        AND f.type = 'daily'
      ) || '%'
      LIMIT 1
    )
    WHERE machine_id IS NULL
    AND (SELECT f.type FROM forms f WHERE f.id = submissions.form_id) = 'daily';
  `);
} catch (e) {
  // If migration fails due to no matching machines, leave as NULL for manual fix
  console.log('Daily submissions migration: some records may need manual machine assignment');
}

// attempt to migrate users schema to add area + allow 'teknisi' role
try {
  // detect if area column exists
  const cols = db.prepare(`PRAGMA table_info(users)`).all();
  const hasArea = cols.some(c => String(c.name).toLowerCase() === 'area');
  // crude detection of CHECK constraint by trying to insert teknisi into temp
  let needRecreate = false;
  try {
    // if role constraint disallows 'teknisi', insertion will fail; do not persist
    db.prepare(`INSERT INTO users(username, role) VALUES ('__temp_check__','teknisi')`).run();
    db.prepare(`DELETE FROM users WHERE username='__temp_check__'`).run();
  } catch { needRecreate = true; }
  if (!hasArea || needRecreate) {
    db.exec(`
      BEGIN;
      CREATE TABLE IF NOT EXISTS users_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        role TEXT NOT NULL CHECK(role IN ('admin','operator','teknisi')),
        area TEXT,
        password_hash TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      INSERT INTO users_new(id, username, role, area, password_hash, created_at)
        SELECT id, username, CASE WHEN role IN ('admin','operator') THEN role ELSE 'operator' END AS role,
               NULL as area, password_hash, created_at FROM users;
      DROP TABLE users;
      ALTER TABLE users_new RENAME TO users;
      COMMIT;
    `);
  }
} catch {}

// migration to add nik column
try {
  db.exec(`ALTER TABLE users ADD COLUMN nik TEXT UNIQUE`);
} catch (_) {}

// seed default admin if no users
try {
  const row = db.prepare(`SELECT COUNT(1) as c FROM users`).get();
  if ((row?.c ?? 0) === 0) {
    const hash = bcrypt.hashSync('admin123', 10);
    db.prepare(`INSERT INTO users(username, role, password_hash) VALUES (?,?,?)`).run('admin', 'admin', hash);
  }
} catch {}

// corrective records
db.exec(`
CREATE TABLE IF NOT EXISTS corrective (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  date TEXT NOT NULL,
  place TEXT,
  phone TEXT,
  created_by TEXT
);
CREATE TABLE IF NOT EXISTS corrective_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  corrective_id INTEGER NOT NULL,
  idx INTEGER NOT NULL,
  machine TEXT,
  equipment TEXT,
  problem TEXT,
  action TEXT,
  time_start TEXT,
  time_end TEXT,
  status INTEGER NOT NULL DEFAULT 0,
  pending_note TEXT,
  done_by TEXT,
  done_at TEXT,
  FOREIGN KEY(corrective_id) REFERENCES corrective(id)
);
`);
// migration for existing DBs
try { db.exec(`ALTER TABLE corrective ADD COLUMN created_by TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE corrective_items ADD COLUMN status INTEGER NOT NULL DEFAULT 0`); } catch (_) {}
try { db.exec(`ALTER TABLE corrective_items ADD COLUMN time_start TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE corrective_items ADD COLUMN time_end TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE corrective_items ADD COLUMN pending_note TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE corrective_items ADD COLUMN done_by TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE corrective_items ADD COLUMN done_at TEXT`); } catch (_) {}

// --- migration ringan: kolom klaim untuk corrective_items ---
try { db.prepare(`ALTER TABLE corrective_items ADD COLUMN claimed_by TEXT`).run(); } catch {}
try { db.prepare(`ALTER TABLE corrective_items ADD COLUMN claimed_at TEXT`).run(); } catch {}


// sparepart usage
db.exec(`
CREATE TABLE IF NOT EXISTS sparepart_usage (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  date TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'out',
  machine TEXT,
  part_name TEXT,
  part_number TEXT,
  qty REAL,
  unit TEXT,
  used_by TEXT,
  note TEXT
);
CREATE TABLE IF NOT EXISTS sparepart_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  part_name TEXT NOT NULL,
  part_number TEXT,
  unit TEXT,
  min_stock REAL DEFAULT 0,
  alert_level INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  current_stock INTEGER DEFAULT 0,
  UNIQUE(part_name, part_number)
);
CREATE INDEX IF NOT EXISTS idx_sparepart_items_part ON sparepart_items(part_name, part_number);
`);
// migration attempts for existing DBs
try { db.exec(`ALTER TABLE sparepart_usage ADD COLUMN kind TEXT NOT NULL DEFAULT 'out'`); } catch (_) {}
try { db.exec(`ALTER TABLE sparepart_usage ADD COLUMN part_number TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE sparepart_usage ADD COLUMN unit TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE sparepart_usage ADD COLUMN used_by TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE sparepart_items ADD COLUMN current_stock INTEGER DEFAULT 0`); } catch (_) {}
try { db.exec(`ALTER TABLE sparepart_items ADD COLUMN alert_level INTEGER DEFAULT 0`); } catch (_) {}
try { db.exec(`ALTER TABLE sparepart_items ADD COLUMN storage_location TEXT`); } catch (_) {}

// TPM assignments: admin assigns machine+form+schedule to technicians
db.exec(`
CREATE TABLE IF NOT EXISTS tpm_assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  machine_id INTEGER NOT NULL,
  form_id INTEGER NOT NULL,
  schedule TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY(user_id) REFERENCES users(id),
  FOREIGN KEY(machine_id) REFERENCES machines(id),
  FOREIGN KEY(form_id) REFERENCES forms(id)
);
CREATE INDEX IF NOT EXISTS idx_tpm_assign_user ON tpm_assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_tpm_assign_machine ON tpm_assignments(machine_id);
`);
// migration for existing DBs
try { db.exec(`ALTER TABLE tpm_assignments ADD COLUMN target_date TEXT`); } catch (_) {}
try { db.exec(`ALTER TABLE tpm_assignments ADD COLUMN status INTEGER NOT NULL DEFAULT 0`); } catch (_) {}

// Daily assignments: daily tasks for technicians, reset every day at 00:00
db.exec(`
CREATE TABLE IF NOT EXISTS daily_assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  machine_id INTEGER NOT NULL,
  form_id INTEGER NOT NULL,
  date TEXT NOT NULL,
  claimed_by INTEGER,
  claimed_at TEXT,
  completed_by INTEGER,
  completed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY(user_id) REFERENCES users(id),
  FOREIGN KEY(machine_id) REFERENCES machines(id),
  FOREIGN KEY(form_id) REFERENCES forms(id),
  FOREIGN KEY(claimed_by) REFERENCES users(id),
  FOREIGN KEY(completed_by) REFERENCES users(id)
);
CREATE INDEX IF NOT EXISTS idx_daily_assign_date ON daily_assignments(date);
CREATE INDEX IF NOT EXISTS idx_daily_assign_machine ON daily_assignments(machine_id);
CREATE INDEX IF NOT EXISTS idx_daily_assign_user ON daily_assignments(user_id);
`);

// Work Orders
db.exec(`
CREATE TABLE IF NOT EXISTS work_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL CHECK(type IN ('perbaikan', 'improvement')),
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted', 'approved', 'in_progress', 'done')),
  submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
  submitted_by TEXT NOT NULL,
  approved_at TEXT,
  approved_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_work_orders_type_status ON work_orders(type, status);
CREATE INDEX IF NOT EXISTS idx_work_orders_submitted_by ON work_orders(submitted_by);
`);

db.exec(`
CREATE TABLE IF NOT EXISTS work_order_attachments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  work_order_id INTEGER NOT NULL,
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  mime_type TEXT,
  size INTEGER,
  uploaded_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY(work_order_id) REFERENCES work_orders(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_work_order_attachments_wo_id ON work_order_attachments(work_order_id);
`);

db.exec(`
CREATE TABLE IF NOT EXISTS work_order_updates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  work_order_id INTEGER NOT NULL,
  update_text TEXT,
  updated_by TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  status_update TEXT CHECK(status_update IN ('in_progress', 'done')),
  FOREIGN KEY(work_order_id) REFERENCES work_orders(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_work_order_updates_wo_id ON work_order_updates(work_order_id);
CREATE INDEX IF NOT EXISTS idx_work_order_updates_updated_by ON work_order_updates(updated_by);
`);

// migrations for existing DBs - none needed as new tables

db.exec(`
CREATE TABLE IF NOT EXISTS app_config (
 key TEXT PRIMARY KEY,
 value TEXT NOT NULL,
 description TEXT
);
`);

try {
 db.prepare(`INSERT OR IGNORE INTO app_config (key, value, description) VALUES ('email_host', 'smtp.gmail.com', 'Email SMTP Host')`).run();
 db.prepare(`INSERT OR IGNORE INTO app_config (key, value, description) VALUES ('email_port', '587', 'Email SMTP Port')`).run();
 db.prepare(`INSERT OR IGNORE INTO app_config (key, value, description) VALUES ('email_user', '', 'Email Username')`).run();
 db.prepare(`INSERT OR IGNORE INTO app_config (key, value, description) VALUES ('email_pass', '', 'Email Password (App Password for Gmail)')`).run();
 db.prepare(`INSERT OR IGNORE INTO app_config (key, value, description) VALUES ('admin_email', '', 'Admin Email for Alerts')`).run();
 db.prepare(`INSERT OR IGNORE INTO app_config (key, value, description) VALUES ('twilio_sid', '', 'Twilio Account SID')`).run();
 db.prepare(`INSERT OR IGNORE INTO app_config (key, value, description) VALUES ('twilio_token', '', 'Twilio Auth Token')`).run();
 db.prepare(`INSERT OR IGNORE INTO app_config (key, value, description) VALUES ('twilio_phone', '', 'Twilio WhatsApp Phone Number')`).run();
 db.prepare(`INSERT OR IGNORE INTO app_config (key, value, description) VALUES ('admin_phone', '', 'Admin WhatsApp Phone Number')`).run();
} catch (e) {
 console.log('App config seed error:', e);
}

export default db;
