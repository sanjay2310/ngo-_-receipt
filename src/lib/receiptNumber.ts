import type Database from 'better-sqlite3';
import { getFinancialYear } from './utils';

function deriveInitials(name: string): string {
  const SKIP = new Set(['AND', 'OF', 'THE', 'FOR', 'A', 'AN']);
  return name
    .trim()
    .split(/\s+/)
    .filter(w => w.length > 0 && !SKIP.has(w.toUpperCase()))
    .map(w => w[0].toUpperCase())
    .join('');
}

interface Settings {
  short_name: string;
  name: string;
  selected_financial_year: string;
}

interface FyCounter {
  last_number: number;
}

/**
 * Finds the next receipt number that does NOT already exist in the receipts table.
 * Starts from (fy_counters.last_number + 1) and skips any already-used numbers.
 *
 * @param commit  Pass true when actually creating a receipt — updates fy_counters.
 *                Pass false for preview only (next-number API).
 */
export function nextReceiptNumber(
  db: Database.Database,
  commit = false
): string {
  const settings = db.prepare(
    'SELECT short_name, name, selected_financial_year FROM ngo_settings WHERE id = 1'
  ).get() as Settings | undefined;

  const raw       = settings?.short_name?.trim() || deriveInitials(settings?.name || '') || 'RCP';
  const shortName = raw.toUpperCase();

  // Use admin-selected FY, fall back to calendar-based current FY
  const fy = settings?.selected_financial_year?.trim() || getFinancialYear();

  // Get counter for this specific FY
  const counter = db.prepare(
    'SELECT last_number FROM fy_counters WHERE financial_year = ?'
  ).get(fy) as FyCounter | undefined;

  let candidate = (counter?.last_number ?? 0) + 1;

  // Skip any numbers that are already used in the receipts table
  // (handles manual entries, imports, or gaps from deleted receipts)
  while (true) {
    const receiptNum = `${shortName}/${fy}/${String(candidate).padStart(4, '0')}`;
    const exists = db.prepare(
      'SELECT id FROM receipts WHERE receipt_number = ?'
    ).get(receiptNum);
    if (!exists) break;
    candidate++;
  }

  if (commit) {
    // Upsert the counter only when a receipt is actually being saved
    db.prepare(`
      INSERT INTO fy_counters (financial_year, last_number)
      VALUES (?, ?)
      ON CONFLICT(financial_year) DO UPDATE SET last_number = excluded.last_number
    `).run(fy, candidate);
  }

  return `${shortName}/${fy}/${String(candidate).padStart(4, '0')}`;
}
