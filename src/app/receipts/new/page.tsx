'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  User, Phone, Mail, CreditCard, MapPin,
  Hash, IndianRupee, CalendarDays, Landmark,
  FileText, Save, Loader2, AlertCircle, RefreshCw
} from 'lucide-react';

const CORPUS_PURPOSES = [
  'Medical Fund', 'Building Fund', 'Education Fund', 'Child Welfare Fund', 'Other'
];

const PAYMENT_MODES = ['Cash', 'UPI', 'Bank Transfer', 'Cheque'];

interface FormData {
  receipt_number: string;
  donor_name: string;
  mobile: string;
  email: string;
  pan: string;
  address: string;
  donation_type: 'General' | 'Corpus';
  amount: string;
  purpose: string;
  custom_purpose: string;
  donation_date: string;
  payment_mode: string;
  reference_no: string;
}

const EMPTY: FormData = {
  receipt_number: '', donor_name: '', mobile: '', email: '',
  pan: '', address: '', donation_type: 'General', amount: '',
  purpose: '', custom_purpose: '',
  donation_date: new Date().toISOString().split('T')[0],
  payment_mode: 'Cash', reference_no: '',
};

function InputField({
  icon: Icon, label, required, children
}: { icon: React.ElementType; label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
        <Icon size={13} className="text-slate-400" />
        {label}
        {required && <span className="text-red-400">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls = "w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400 transition-all";

export default function NewReceiptPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormData>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loadingNum, setLoadingNum] = useState(true); // start true so spinner shows immediately

  const fetchNextNumber = async () => {
    setLoadingNum(true);
    try {
      const res  = await fetch('/api/receipts/next-number');
      const data = await res.json();
      if (!res.ok || !data.receipt_number) {
        console.error('next-number API error:', data.error);
        return; // leave field as-is (still empty string — controlled)
      }
      setForm(f => ({ ...f, receipt_number: data.receipt_number }));
    } catch (e) {
      console.error('fetchNextNumber failed:', e);
    } finally {
      setLoadingNum(false);
    }
  };

  useEffect(() => { fetchNextNumber(); }, []);

  const set = (key: keyof FormData, val: string) =>
    setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.donor_name.trim()) return setError('Donor name is required');
    if (!form.mobile.trim()) return setError('Mobile number is required');
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0)
      return setError('Enter a valid donation amount');
    if (!form.donation_date) return setError('Donation date is required');

    setSaving(true);
    try {
      const res = await fetch('/api/receipts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create receipt');
      router.push(`/receipts/${data.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">New Receipt</h1>
        <p className="text-slate-500 text-sm mt-0.5">Fill in donor and donation details to generate a receipt</p>
      </div>

      {error && (
        <div className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          <AlertCircle size={15} className="flex-shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Receipt Info */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-5">
          <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
            <Hash size={15} className="text-emerald-500" />
            <h2 className="font-semibold text-slate-800 text-sm">Receipt Information</h2>
          </div>
          <InputField icon={Hash} label="Receipt Number" required>
            <div className="flex gap-2">
              <input
                value={form.receipt_number}
                onChange={e => set('receipt_number', e.target.value)}
                placeholder={loadingNum ? 'Generating…' : 'e.g. GPGT/2026-27/0001'}
                className={`${inputCls} flex-1 font-mono tracking-wide text-emerald-700 font-semibold placeholder:font-normal placeholder:text-slate-400 placeholder:tracking-normal`}
              />
              <button
                type="button"
                onClick={fetchNextNumber}
                disabled={loadingNum}
                title="Regenerate number"
                className="px-3 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-500 transition-colors disabled:opacity-40"
              >
                <RefreshCw size={15} className={loadingNum ? 'animate-spin' : ''} />
              </button>
            </div>
          </InputField>
        </div>

        {/* Donor Info */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-5">
          <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
            <User size={15} className="text-emerald-500" />
            <h2 className="font-semibold text-slate-800 text-sm">Donor Information</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <InputField icon={User} label="Donor Name" required>
              <input
                value={form.donor_name}
                onChange={e => set('donor_name', e.target.value)}
                placeholder="Full name"
                className={inputCls}
              />
            </InputField>
            <InputField icon={Phone} label="Mobile Number" required>
              <input
                type="tel"
                value={form.mobile}
                onChange={e => set('mobile', e.target.value)}
                placeholder="e.g. 9876543210"
                className={inputCls}
              />
            </InputField>
            <InputField icon={Mail} label="Email Address">
              <input
                type="email"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="donor@email.com"
                className={inputCls}
              />
            </InputField>
            <InputField icon={CreditCard} label="PAN Number">
              <input
                value={form.pan}
                onChange={e => set('pan', e.target.value.toUpperCase())}
                placeholder="e.g. ABCDE1234F"
                maxLength={10}
                className={`${inputCls} uppercase font-mono`}
              />
            </InputField>
          </div>
          <InputField icon={MapPin} label="Address">
            <textarea
              value={form.address}
              onChange={e => set('address', e.target.value)}
              placeholder="Donor's address"
              rows={2}
              className={`${inputCls} resize-none`}
            />
          </InputField>
        </div>

        {/* Donation Details */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-5">
          <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
            <IndianRupee size={15} className="text-emerald-500" />
            <h2 className="font-semibold text-slate-800 text-sm">Donation Details</h2>
          </div>

          {/* Donation Type Toggle */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Donation Type *</label>
            <div className="flex gap-3">
              {(['General', 'Corpus'] as const).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => { set('donation_type', type); set('purpose', ''); set('custom_purpose', ''); }}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${
                    form.donation_type === type
                      ? type === 'General'
                        ? 'border-sky-500 bg-sky-50 text-sky-700'
                        : 'border-violet-500 bg-violet-50 text-violet-700'
                      : 'border-slate-200 text-slate-500 hover:border-slate-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <InputField icon={IndianRupee} label="Amount (₹)" required>
              <input
                type="number"
                min="1"
                step="0.01"
                value={form.amount}
                onChange={e => set('amount', e.target.value)}
                placeholder="0.00"
                className={inputCls}
              />
            </InputField>

            <InputField icon={FileText} label="Purpose">
              <select
                value={form.purpose}
                onChange={e => { set('purpose', e.target.value); if (e.target.value !== 'Other') set('custom_purpose', ''); }}
                disabled={form.donation_type === 'General'}
                className={`${inputCls} disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed`}
              >
                <option value="">{form.donation_type === 'General' ? '— N/A for General —' : 'Select purpose'}</option>
                {CORPUS_PURPOSES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </InputField>
          </div>

          {form.purpose === 'Other' && form.donation_type === 'Corpus' && (
            <InputField icon={FileText} label="Specify Purpose" required>
              <input
                value={form.custom_purpose}
                onChange={e => set('custom_purpose', e.target.value)}
                placeholder="Describe the specific purpose"
                className={inputCls}
              />
            </InputField>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <InputField icon={CalendarDays} label="Donation Date" required>
              <input
                type="date"
                value={form.donation_date}
                onChange={e => set('donation_date', e.target.value)}
                className={inputCls}
              />
            </InputField>
            <InputField icon={Landmark} label="Payment Mode" required>
              <select
                value={form.payment_mode}
                onChange={e => set('payment_mode', e.target.value)}
                className={inputCls}
              >
                {PAYMENT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </InputField>
          </div>

          {form.payment_mode !== 'Cash' && (
            <InputField icon={Hash} label="Cheque / UTR / Reference No.">
              <input
                value={form.reference_no}
                onChange={e => set('reference_no', e.target.value)}
                placeholder="Reference number"
                className={inputCls}
              />
            </InputField>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? 'Creating…' : 'Create Receipt'}
          </button>
        </div>
      </form>
    </div>
  );
}
