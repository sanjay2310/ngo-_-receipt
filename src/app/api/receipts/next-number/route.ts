import { NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { nextReceiptNumber } from '@/lib/receiptNumber';

export async function GET() {
  try {
    const db             = getDb();
    const receipt_number = nextReceiptNumber(db, false); // preview only, no commit
    return NextResponse.json({ receipt_number });
  } catch (error) {
    console.error('GET next-number error:', error);
    return NextResponse.json({ error: 'Failed to get next number' }, { status: 500 });
  }
}
