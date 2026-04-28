'use client';

import { formatDate, formatCurrency, numberToWords } from '@/lib/utils';

interface NgoSettings {
  name: string;
  address: string;
  darpan_id: string;
  certificate_80g: string;
  pan: string;
  phone: string;
  email: string;
  signatory_image: string;
}

interface Receipt {
  id: number;
  receipt_number: string;
  donor_name: string;
  mobile: string;
  email: string;
  pan: string;
  address: string;
  donation_type: string;
  amount: number;
  purpose: string;
  custom_purpose: string;
  donation_date: string;
  payment_mode: string;
  reference_no: string;
  created_at: string;
}

interface Props {
  receipt: Receipt;
  settings: NgoSettings;
}

export default function ReceiptDocument({ receipt, settings }: Props) {
  const purposeLabel =
    receipt.donation_type === 'Corpus'
      ? receipt.purpose === 'Other' && receipt.custom_purpose
        ? receipt.custom_purpose
        : receipt.purpose || '—'
      : 'General Donation';

  return (
    <div
      id="receipt-document"
      className="bg-white"
      style={{
        width: '794px',
        /* No minHeight — let content drive the height so html2pdf never spills to page 2 */
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        color: '#1e293b',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top accent bar */}
      <div style={{ height: '6px', background: 'linear-gradient(90deg, #059669, #10b981, #34d399)', flexShrink: 0 }} />

      {/* ── MAIN CONTENT ── */}
      <div style={{ padding: '40px 48px 0 48px', flex: 1 }}>
        {/* HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '24px', fontWeight: '800', color: '#059669', letterSpacing: '-0.5px', lineHeight: 1.2 }}>
              {settings.name || 'NGO Name'}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px', lineHeight: 1.6, maxWidth: '340px' }}>
              {settings.address}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '10px' }}>
              {settings.phone && (
                <span style={{ fontSize: '11px', color: '#475569' }}>📞 {settings.phone}</span>
              )}
              {settings.email && (
                <span style={{ fontSize: '11px', color: '#475569' }}>✉ {settings.email}</span>
              )}
            </div>
            <div style={{ display: 'flex', gap: '16px', marginTop: '8px', flexWrap: 'wrap' }}>
              {settings.pan && (
                <span style={{ fontSize: '11px', background: '#f0fdf4', color: '#166534', padding: '2px 8px', borderRadius: '4px', fontWeight: '600' }}>
                  PAN: {settings.pan}
                </span>
              )}
              {settings.certificate_80g && (
                <span style={{ fontSize: '11px', background: '#eff6ff', color: '#1e40af', padding: '2px 8px', borderRadius: '4px', fontWeight: '600' }}>
                  80G: {settings.certificate_80g}
                </span>
              )}
              {settings.darpan_id && (
                <span style={{ fontSize: '11px', background: '#fdf4ff', color: '#6b21a8', padding: '2px 8px', borderRadius: '4px', fontWeight: '600' }}>
                  DARPAN: {settings.darpan_id}
                </span>
              )}
            </div>
          </div>

          {/* Receipt badge */}
          <div style={{
            textAlign: 'right',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '16px 20px',
            minWidth: '190px',
            flexShrink: 0,
          }}>
            <div style={{ fontSize: '10px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Donation Receipt
            </div>
            <div style={{ fontSize: '18px', fontWeight: '800', color: '#059669', marginTop: '4px', fontFamily: 'monospace' }}>
              {receipt.receipt_number}
            </div>
            <div style={{ height: '1px', background: '#e2e8f0', margin: '10px 0' }} />
            <div style={{ fontSize: '11px', color: '#64748b' }}>
              Date: <strong style={{ color: '#1e293b' }}>{formatDate(receipt.donation_date)}</strong>
            </div>
          </div>
        </div>

        {/* DIVIDER */}
        <div style={{ height: '1px', background: 'linear-gradient(90deg, #059669 0%, #e2e8f0 100%)', marginBottom: '28px' }} />

        {/* DONOR DETAILS */}
        <div style={{
          background: '#f8fafc',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          padding: '20px 24px',
          marginBottom: '24px',
        }}>
          <div style={{ fontSize: '10px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '14px' }}>
            Received with thanks from
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
            <div>
              <div style={{ fontSize: '10px', color: '#94a3b8', marginBottom: '2px' }}>Donor Name</div>
              <div style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>{receipt.donor_name}</div>
            </div>
            <div>
              <div style={{ fontSize: '10px', color: '#94a3b8', marginBottom: '2px' }}>Mobile</div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b', fontFamily: 'monospace' }}>{receipt.mobile}</div>
            </div>
            {receipt.email && (
              <div>
                <div style={{ fontSize: '10px', color: '#94a3b8', marginBottom: '2px' }}>Email</div>
                <div style={{ fontSize: '12px', color: '#1e293b' }}>{receipt.email}</div>
              </div>
            )}
            {receipt.pan && (
              <div>
                <div style={{ fontSize: '10px', color: '#94a3b8', marginBottom: '2px' }}>PAN</div>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#1e293b', fontFamily: 'monospace', textTransform: 'uppercase' }}>{receipt.pan}</div>
              </div>
            )}
            {receipt.address && (
              <div style={{ gridColumn: '1 / -1' }}>
                <div style={{ fontSize: '10px', color: '#94a3b8', marginBottom: '2px' }}>Address</div>
                <div style={{ fontSize: '12px', color: '#1e293b', lineHeight: 1.5 }}>{receipt.address}</div>
              </div>
            )}
          </div>
        </div>

        {/* DONATION TABLE */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '24px' }}>
          <thead>
            <tr style={{ background: '#0f172a' }}>
              {['Description', 'Donation Type', 'Payment Mode', 'Reference No.', 'Amount'].map(h => (
                <th key={h} style={{
                  padding: '10px 14px',
                  textAlign: h === 'Amount' ? 'right' : 'left',
                  fontSize: '10px', fontWeight: '700', color: '#94a3b8',
                  textTransform: 'uppercase', letterSpacing: '0.8px',
                }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
              <td style={{ padding: '14px 14px', fontSize: '13px', color: '#1e293b', fontWeight: '500' }}>
                {purposeLabel}
              </td>
              <td style={{ padding: '14px 14px', fontSize: '12px' }}>
                <span style={{
                  background: receipt.donation_type === 'Corpus' ? '#f5f3ff' : '#eff6ff',
                  color: receipt.donation_type === 'Corpus' ? '#6d28d9' : '#1d4ed8',
                  padding: '3px 10px', borderRadius: '20px', fontWeight: '600', fontSize: '11px',
                }}>
                  {receipt.donation_type}
                </span>
              </td>
              <td style={{ padding: '14px 14px', fontSize: '12px', color: '#475569' }}>{receipt.payment_mode}</td>
              <td style={{ padding: '14px 14px', fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace' }}>
                {receipt.reference_no || '—'}
              </td>
              <td style={{ padding: '14px 14px', fontSize: '14px', fontWeight: '700', color: '#059669', textAlign: 'right' }}>
                {formatCurrency(receipt.amount)}
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr style={{ background: '#f8fafc', borderTop: '2px solid #e2e8f0' }}>
              <td colSpan={4} style={{ padding: '12px 14px', fontSize: '12px', fontWeight: '700', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Total Amount
              </td>
              <td style={{ padding: '12px 14px', fontSize: '18px', fontWeight: '800', color: '#059669', textAlign: 'right' }}>
                {formatCurrency(receipt.amount)}
              </td>
            </tr>
          </tfoot>
        </table>

        {/* AMOUNT IN WORDS */}
        <div style={{
          background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
          border: '1px solid #bbf7d0',
          borderRadius: '10px',
          padding: '14px 20px',
          marginBottom: '24px',
        }}>
          <span style={{ fontSize: '10px', fontWeight: '700', color: '#16a34a', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            Amount in Words:{' '}
          </span>
          <span style={{ fontSize: '13px', fontWeight: '600', color: '#166534' }}>
            {numberToWords(receipt.amount)}
          </span>
        </div>

        {/* 80G NOTE */}
        {settings.certificate_80g && (
          <div style={{
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '8px',
            padding: '10px 16px',
            marginBottom: '24px',
            fontSize: '11px',
            color: '#1e40af',
            lineHeight: 1.6,
          }}>
            <strong>80G Benefit:</strong> Donation is eligible for tax exemption under section 80G of the Income Tax Act, 1961.
            Certificate No: <strong>{settings.certificate_80g}</strong>
          </div>
        )}
      </div>

      {/* ── FOOTER — normal flow, not absolute ── */}
      <div style={{
        padding: '20px 48px 24px 48px',
        borderTop: '1px solid #e2e8f0',
        marginTop: '32px',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8', fontStyle: 'italic' }}>
              This is a computer generated receipt and does not require a physical signature.
            </div>
            <div style={{ fontSize: '10px', color: '#cbd5e1', marginTop: '4px' }}>
              Generated on {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            {settings.signatory_image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.signatory_image}
                alt="Authorized Signatory"
                style={{ height: '50px', objectFit: 'contain', marginBottom: '4px', display: 'block', marginLeft: 'auto' }}
              />
            ) : (
              <div style={{ height: '40px', width: '120px', borderBottom: '1.5px solid #94a3b8', marginBottom: '4px', marginLeft: 'auto' }} />
            )}
            <div style={{ fontSize: '10px', fontWeight: '600', color: '#475569' }}>Authorized Signatory</div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>{settings.name}</div>
          </div>
        </div>
      </div>

      {/* Bottom accent bar */}
      <div style={{ height: '4px', background: 'linear-gradient(90deg, #059669, #10b981, #34d399)', flexShrink: 0 }} />
    </div>
  );
}
