import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { nextReceiptNumber } from '@/lib/receiptNumber';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q')?.trim() || '';

    const db = getDb();
    const rows = q
      ? db.prepare(`
          SELECT * FROM receipts
          WHERE receipt_number LIKE ? OR donor_name LIKE ? OR mobile LIKE ?
          ORDER BY id DESC
        `).all(`%${q}%`, `%${q}%`, `%${q}%`)
      : db.prepare('SELECT * FROM receipts ORDER BY id DESC').all();

    return NextResponse.json(rows);
  } catch (error) {
    console.error('GET receipts error:', error);
    return NextResponse.json({ error: 'Failed to fetch receipts' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      receipt_number, donor_name, mobile, email, pan, address,
      donation_type, amount, purpose, custom_purpose,
      donation_date, payment_mode, reference_no,
    } = body;

    const db = getDb();

    // Use provided receipt_number OR auto-generate a unique one (commits counter)
    const finalReceiptNumber = receipt_number?.trim() || nextReceiptNumber(db, true);

    const result = db.prepare(`
      INSERT INTO receipts (
        receipt_number, donor_name, mobile, email, pan, address,
        donation_type, amount, purpose, custom_purpose,
        donation_date, payment_mode, reference_no
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      finalReceiptNumber, donor_name, mobile, email || '', pan || '', address || '',
      donation_type, amount, purpose || '', custom_purpose || '',
      donation_date, payment_mode, reference_no || ''
    );

    const created = db.prepare('SELECT * FROM receipts WHERE id = ?').get(result.lastInsertRowid);
    return NextResponse.json(created, { status: 201 });
  } catch (error: unknown) {
    console.error('POST receipt error:', error);
    const msg = error instanceof Error ? error.message : 'Failed to create receipt';
    if (msg.includes('UNIQUE constraint')) {
      return NextResponse.json({ error: 'Receipt number already exists' }, { status: 409 });
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
