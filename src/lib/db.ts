import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'ngo.db');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

let db: Database.Database;

function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    initSchema(db);
  }
  return db;
}

function columnNames(db: Database.Database, table: string): string[] {
  const rows = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  return rows.map(r => r.name);
}

function addColumnIfMissing(db: Database.Database, table: string, col: string, def: string) {
  if (!columnNames(db, table).includes(col)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
  }
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS ngo_settings (
      id                      INTEGER PRIMARY KEY DEFAULT 1,
      name                    TEXT NOT NULL DEFAULT '',
      short_name              TEXT NOT NULL DEFAULT '',
      address                 TEXT NOT NULL DEFAULT '',
      darpan_id               TEXT NOT NULL DEFAULT '',
      certificate_80g         TEXT NOT NULL DEFAULT '',
      pan                     TEXT NOT NULL DEFAULT '',
      phone                   TEXT NOT NULL DEFAULT '',
      email                   TEXT NOT NULL DEFAULT '',
      signatory_image         TEXT DEFAULT NULL,
      selected_financial_year TEXT NOT NULL DEFAULT '',
      updated_at              TEXT DEFAULT (datetime('now'))
    );

    INSERT OR IGNORE INTO ngo_settings (id) VALUES (1);

    CREATE TABLE IF NOT EXISTS receipts (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      receipt_number  TEXT NOT NULL UNIQUE,
      donor_name      TEXT NOT NULL,
      mobile          TEXT NOT NULL,
      email           TEXT DEFAULT '',
      pan             TEXT DEFAULT '',
      address         TEXT DEFAULT '',
      donation_type   TEXT NOT NULL DEFAULT 'General',
      amount          REAL NOT NULL,
      purpose         TEXT DEFAULT '',
      custom_purpose  TEXT DEFAULT '',
      donation_date   TEXT NOT NULL,
      payment_mode    TEXT NOT NULL,
      reference_no    TEXT DEFAULT '',
      created_at      TEXT DEFAULT (datetime('now'))
    );

    -- Per-financial-year counter table (one row per FY)
    CREATE TABLE IF NOT EXISTS fy_counters (
      financial_year  TEXT PRIMARY KEY,
      last_number     INTEGER NOT NULL DEFAULT 0
    );

    -- Legacy table — kept for migration only
    CREATE TABLE IF NOT EXISTS receipt_counter (
      id              INTEGER PRIMARY KEY DEFAULT 1,
      last_number     INTEGER NOT NULL DEFAULT 0,
      financial_year  TEXT NOT NULL DEFAULT ''
    );
    INSERT OR IGNORE INTO receipt_counter (id, last_number, financial_year) VALUES (1, 0, '');
  `);

  // Column migrations for existing databases
  addColumnIfMissing(db, 'ngo_settings', 'short_name',              "TEXT NOT NULL DEFAULT ''");
  addColumnIfMissing(db, 'ngo_settings', 'selected_financial_year', "TEXT NOT NULL DEFAULT ''");
  addColumnIfMissing(db, 'receipt_counter', 'financial_year',        "TEXT NOT NULL DEFAULT ''");

  // Migrate old counter into fy_counters (run once, idempotent)
  const old = db.prepare(
    "SELECT last_number, financial_year FROM receipt_counter WHERE id = 1"
  ).get() as { last_number: number; financial_year: string } | undefined;

  if (old && old.financial_year && old.last_number > 0) {
    db.prepare(
      "INSERT OR IGNORE INTO fy_counters (financial_year, last_number) VALUES (?, ?)"
    ).run(old.financial_year, old.last_number);
  }
}

export default getDb;
