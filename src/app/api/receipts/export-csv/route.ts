import { NextResponse } from 'next/server';
import getDb from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const receipts = db.prepare('SELECT * FROM receipts ORDER BY id DESC').all() as Record<string, unknown>[];

    const headers = [
      'Receipt No', 'Donor Name', 'Mobile', 'Email', 'PAN', 'Address',
      'Donation Type', 'Amount', 'Purpose', 'Custom Purpose',
      'Date', 'Payment Mode', 'Reference No', 'Created At'
    ];

    const csvRows = [headers.join(',')];

    for (const r of receipts) {
      const row = [
        r.receipt_number, r.donor_name, r.mobile, r.email, r.pan, r.address,
        r.donation_type, r.amount, r.purpose, r.custom_purpose,
        r.donation_date, r.payment_mode, r.reference_no, r.created_at
      ].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`);
      csvRows.push(row.join(','));
    }

    const csv = csvRows.join('\n');
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="receipts.csv"',
      },
    });
  } catch (error) {
    console.error('CSV export error:', error);
    return NextResponse.json({ error: 'Export failed' }, { status: 500 });
  }
}
