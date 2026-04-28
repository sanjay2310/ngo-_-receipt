import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = getDb();
    const receipt = db.prepare('SELECT * FROM receipts WHERE id = ?').get(id);
    if (!receipt) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(receipt);
  } catch (error) {
    console.error('GET receipt error:', error);
    return NextResponse.json({ error: 'Failed to fetch receipt' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const {
      receipt_number, donor_name, mobile, email, pan, address,
      donation_type, amount, purpose, custom_purpose,
      donation_date, payment_mode, reference_no,
    } = body;

    const db = getDb();

    // Check receipt exists
    const existing = db.prepare('SELECT id FROM receipts WHERE id = ?').get(id);
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    db.prepare(`
      UPDATE receipts SET
        receipt_number = ?, donor_name = ?, mobile = ?, email = ?,
        pan = ?, address = ?, donation_type = ?, amount = ?,
        purpose = ?, custom_purpose = ?, donation_date = ?,
        payment_mode = ?, reference_no = ?
      WHERE id = ?
    `).run(
      receipt_number, donor_name, mobile, email || '', pan || '', address || '',
      donation_type, amount, purpose || '', custom_purpose || '',
      donation_date, payment_mode, reference_no || '', id
    );

    const updated = db.prepare('SELECT * FROM receipts WHERE id = ?').get(id);
    return NextResponse.json(updated);
  } catch (error: unknown) {
    console.error('PUT receipt error:', error);
    const msg = error instanceof Error ? error.message : 'Failed to update receipt';
    if (msg.includes('UNIQUE constraint')) {
      return NextResponse.json({ error: 'Receipt number already in use' }, { status: 409 });
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = getDb();
    db.prepare('DELETE FROM receipts WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE receipt error:', error);
    return NextResponse.json({ error: 'Failed to delete receipt' }, { status: 500 });
  }
}
