import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const settings = db.prepare('SELECT * FROM ngo_settings WHERE id = 1').get();
    return NextResponse.json(settings || {});
  } catch (error) {
    console.error('GET settings error:', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name, short_name, address, darpan_id, certificate_80g,
      pan, phone, email, signatory_image, selected_financial_year,
    } = body;

    const db = getDb();
    db.prepare(`
      UPDATE ngo_settings SET
        name = ?, short_name = ?, address = ?, darpan_id = ?, certificate_80g = ?,
        pan = ?, phone = ?, email = ?,
        signatory_image = COALESCE(?, signatory_image),
        selected_financial_year = ?,
        updated_at = datetime('now')
      WHERE id = 1
    `).run(
      name, short_name || '', address, darpan_id, certificate_80g,
      pan, phone, email,
      signatory_image || null,
      selected_financial_year || ''
    );

    const updated = db.prepare('SELECT * FROM ngo_settings WHERE id = 1').get();
    return NextResponse.json(updated);
  } catch (error) {
    console.error('POST settings error:', error);
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
  }
}
