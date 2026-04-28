'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import {
  Download, ArrowLeft, Printer, Copy, Trash2,
  CheckCircle2, Loader2, AlertCircle, Pencil
} from 'lucide-react';
import Link from 'next/link';
import ReceiptDocument from '@/components/ReceiptDocument';

interface NgoSettings {
  name: string; address: string; darpan_id: string;
  certificate_80g: string; pan: string; phone: string;
  email: string; signatory_image: string;
}
interface Receipt {
  id: number; receipt_number: string; donor_name: string; mobile: string;
  email: string; pan: string; address: string; donation_type: string;
  amount: number; purpose: string; custom_purpose: string;
  donation_date: string; payment_mode: string; reference_no: string; created_at: string;
}

const EMPTY_SETTINGS: NgoSettings = {
  name: '', address: '', darpan_id: '', certificate_80g: '', pan: '', phone: '', email: '', signatory_image: ''
};

export default function ReceiptViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [settings, setSettings] = useState<NgoSettings>(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [toast, setToast] = useState<string>('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [rRes, sRes] = await Promise.all([
          fetch(`/api/receipts/${id}`),
          fetch('/api/settings'),
        ]);
        if (rRes.status === 404) { setNotFound(true); return; }
        const r = await rRes.json();
        const s = await sRes.json();
        setReceipt(r);
        setSettings({ ...EMPTY_SETTINGS, ...s });
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const handleDownloadPDF = async () => {
    if (!receipt) return;
    setDownloading(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);

      const element = document.getElementById('receipt-document');
      if (!element) throw new Error('Receipt element not found');

      // Render the element to a high-res canvas
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        windowWidth: element.scrollWidth,
        width: element.scrollWidth,
        height: element.scrollHeight,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.98);

      // Create a PDF page sized exactly to the canvas (in mm).
      // 1px = 0.264583mm at 96dpi; canvas is already 2× so divide by 2.
      const MM_PER_PX = 0.264583;
      const pdfW = (canvas.width / 2) * MM_PER_PX;
      const pdfH = (canvas.height / 2) * MM_PER_PX;

      const pdf = new jsPDF({
        orientation: pdfW > pdfH ? 'landscape' : 'portrait',
        unit: 'mm',
        format: [pdfW, pdfH], // custom page = exactly one receipt, no overflow
      });

      pdf.addImage(imgData, 'JPEG', 0, 0, pdfW, pdfH);
      pdf.save(`Receipt-${receipt.receipt_number}.pdf`);
      showToast('PDF downloaded');
    } catch (e) {
      console.error(e);
      showToast('PDF download failed — try Print instead');
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDuplicate = async () => {
    if (!receipt) return;
    const res = await fetch('/api/receipts/next-number');
    const { receipt_number } = await res.json();
    const body = { ...receipt, receipt_number, id: undefined };
    const r = await fetch('/api/receipts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const created = await r.json();
    if (r.ok) {
      showToast(`Duplicated as ${created.receipt_number}`);
      setTimeout(() => router.push(`/receipts/${created.id}`), 1200);
    }
  };

  const handleDelete = async () => {
    if (!receipt || !confirm('Delete this receipt?')) return;
    await fetch(`/api/receipts/${id}`, { method: 'DELETE' });
    router.push('/receipts');
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-slate-400 text-sm">Loading receipt…</p>
      </div>
    </div>
  );

  if (notFound) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center space-y-4">
        <AlertCircle size={40} className="text-red-300 mx-auto" />
        <p className="text-slate-600 font-medium">Receipt not found</p>
        <button onClick={() => router.push('/receipts')} className="text-emerald-600 text-sm hover:underline">
          ← Back to Receipts
        </button>
      </div>
    </div>
  );

  if (!receipt) return null;

  return (
    <div className="min-h-screen bg-slate-100 print:bg-white">
      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 bg-emerald-600 text-white rounded-2xl shadow-lg text-sm font-medium print:hidden">
          <CheckCircle2 size={16} />
          {toast}
        </div>
      )}

      {/* Action Bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4 print:hidden sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-bold text-slate-800 text-sm">{receipt.receipt_number}</h1>
            <p className="text-slate-400 text-xs">{receipt.donor_name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/receipts/${id}/edit`}
            className="flex items-center gap-2 px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <Pencil size={14} />
            Edit
          </Link>
          <button
            onClick={handleDuplicate}
            className="flex items-center gap-2 px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <Copy size={14} />
            Duplicate
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <Printer size={14} />
            Print
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
          >
            {downloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            {downloading ? 'Generating…' : 'Download PDF'}
          </button>
          <button
            onClick={handleDelete}
            className="p-2 hover:bg-red-50 rounded-xl text-red-400 hover:text-red-600 transition-colors"
            title="Delete receipt"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Receipt Preview */}
      <div className="py-8 px-6 flex justify-center print:p-0 print:block">
        <div className="shadow-2xl rounded-xl overflow-hidden print:shadow-none print:rounded-none">
          <ReceiptDocument receipt={receipt} settings={settings} />
        </div>
      </div>

      {/* Print styles */}
      <style jsx global>{`
        @media print {
          body { margin: 0; }
          .ml-64 { margin-left: 0 !important; }
          #receipt-document { width: 210mm !important; min-height: 297mm !important; }
        }
      `}</style>
    </div>
  );
}
