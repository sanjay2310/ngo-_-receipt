'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Save, Building2, Phone, Mail, FileText,
  Upload, CheckCircle2, AlertCircle, Image as ImageIcon,
  Loader2, Hash, CalendarDays, ChevronDown
} from 'lucide-react';
import { getFinancialYear, getFinancialYearOptions } from '@/lib/utils';

interface Settings {
  name: string;
  short_name: string;
  address: string;
  darpan_id: string;
  certificate_80g: string;
  pan: string;
  phone: string;
  email: string;
  signatory_image: string;
  selected_financial_year: string;
}

const EMPTY: Settings = {
  name: '', short_name: '', address: '', darpan_id: '', certificate_80g: '',
  pan: '', phone: '', email: '', signatory_image: '', selected_financial_year: '',
};

export default function SettingsPage() {
  const [form, setForm]         = useState<Settings>(EMPTY);
  const [saving, setSaving]     = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast]       = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [previewNum, setPreviewNum] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const FY_OPTIONS    = getFinancialYearOptions();
  const CURRENT_FY    = getFinancialYear();

  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json())
      .then(d => setForm({ ...EMPTY, ...d }))
      .catch(() => {});
  }, []);

  // Live-preview the receipt number whenever short_name or selected_fy changes
  useEffect(() => {
    const fy      = form.selected_financial_year || CURRENT_FY;
    const abbr    = form.short_name.trim().toUpperCase() || '—';
    setPreviewNum(`${abbr}/${fy}/0001`);
  }, [form.short_name, form.selected_financial_year, CURRENT_FY]);

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res  = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setForm(f => ({ ...f, signatory_image: data.url }));
      showToast('success', 'Signature uploaded');
    } catch {
      showToast('error', 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      showToast('success', 'Settings saved successfully');
    } catch {
      showToast('error', 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400 transition-all";

  const field = (key: keyof Settings, label: string, placeholder: string, type = 'text', extra = '') => (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <input
        type={type}
        value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        placeholder={placeholder}
        className={`${inputCls} ${extra}`}
      />
    </div>
  );

  const effectiveFY = form.selected_financial_year || CURRENT_FY;

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-lg text-sm font-medium ${
          toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-500 text-white'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          {toast.msg}
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-slate-900">NGO Settings</h1>
        <p className="text-slate-500 text-sm mt-0.5">Configure your organization details and receipt numbering</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* ── RECEIPT NUMBERING ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-5">
          <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
            <Hash size={16} className="text-emerald-500" />
            <h2 className="font-semibold text-slate-800 text-sm">Receipt Numbering</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Short name */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                NGO Short Name / Abbreviation
                <span className="ml-1.5 text-xs font-normal text-slate-400">(used in receipt no.)</span>
              </label>
              <input
                type="text"
                value={form.short_name}
                onChange={e => setForm(f => ({ ...f, short_name: e.target.value.toUpperCase().replace(/\s/g, '') }))}
                placeholder="e.g. GPGT"
                maxLength={10}
                className={`${inputCls} font-mono uppercase tracking-widest`}
              />
            </div>

            {/* Financial Year Picker */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Active Financial Year
                <span className="ml-1.5 text-xs font-normal text-slate-400">(receipts will use this FY)</span>
              </label>
              <div className="relative">
                <select
                  value={form.selected_financial_year}
                  onChange={e => setForm(f => ({ ...f, selected_financial_year: e.target.value }))}
                  className={`${inputCls} appearance-none pr-9 cursor-pointer`}
                >
                  <option value="">Auto (current: {CURRENT_FY})</option>
                  {FY_OPTIONS.map(fy => (
                    <option key={fy} value={fy}>
                      {fy}{fy === CURRENT_FY ? '  ← Current' : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Live Preview */}
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Receipt Number Preview</p>
                <p className="font-mono text-xl font-bold text-emerald-600 tracking-wide">{previewNum}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Next receipts will follow: <span className="font-mono text-slate-500">{previewNum.replace('0001', '0002')}</span>,{' '}
                  <span className="font-mono text-slate-500">{previewNum.replace('0001', '0003')}</span>…
                </p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                  <CalendarDays size={13} />
                  Active FY
                </div>
                <span className={`px-3 py-1.5 rounded-lg text-sm font-bold ${
                  effectiveFY === CURRENT_FY
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                }`}>
                  {effectiveFY}
                  {effectiveFY !== CURRENT_FY && ' ⚠ Backdated'}
                </span>
              </div>
            </div>
          </div>

          {effectiveFY !== CURRENT_FY && (
            <div className="flex items-start gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
              <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
              <p>
                You are creating receipts for <strong>{effectiveFY}</strong> (not the current FY {CURRENT_FY}).
                Each financial year has its own independent counter.
              </p>
            </div>
          )}
        </div>

        {/* ── ORGANIZATION DETAILS ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-5">
          <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
            <Building2 size={16} className="text-emerald-500" />
            <h2 className="font-semibold text-slate-800 text-sm">Organization Details</h2>
          </div>
          {field('name', 'NGO Name *', 'e.g. G And P Global Trust')}
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">Address *</label>
            <textarea
              value={form.address}
              onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
              placeholder="Full registered address"
              rows={3}
              className={`${inputCls} resize-none`}
            />
          </div>
        </div>

        {/* ── LEGAL & COMPLIANCE ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-5">
          <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
            <FileText size={16} className="text-emerald-500" />
            <h2 className="font-semibold text-slate-800 text-sm">Legal & Compliance</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {field('darpan_id', 'NGO DARPAN ID', 'e.g. UP/2026/0988025')}
            {field('certificate_80g', '80G Certificate Number', 'e.g. AAFTG2945RF20261')}
            {field('pan', 'NGO PAN', 'e.g. AAFTG2945R', 'text', 'uppercase font-mono')}
          </div>
        </div>

        {/* ── CONTACT ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-5">
          <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
            <Phone size={16} className="text-emerald-500" />
            <h2 className="font-semibold text-slate-800 text-sm">Contact Information</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {field('phone', 'Phone Number', 'e.g. +91 98765 43210', 'tel')}
            {field('email', 'Email Address', 'e.g. info@trust.org', 'email')}
          </div>
        </div>

        {/* ── SIGNATORY ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-4">
          <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
            <Mail size={16} className="text-emerald-500" />
            <h2 className="font-semibold text-slate-800 text-sm">Authorized Signatory</h2>
          </div>
          <div className="flex items-start gap-5">
            <div className="w-28 h-20 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center flex-shrink-0 overflow-hidden">
              {form.signatory_image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.signatory_image} alt="Signatory" className="w-full h-full object-contain p-1" />
              ) : (
                <ImageIcon size={24} className="text-slate-300" />
              )}
            </div>
            <div className="flex-1 space-y-2">
              <p className="text-sm text-slate-600">Upload the authorized signatory&apos;s signature. Appears on every receipt.</p>
              <p className="text-xs text-slate-400">PNG, JPG, WebP · Recommended: transparent PNG</p>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-700 transition-colors disabled:opacity-50"
              >
                {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                {uploading ? 'Uploading…' : 'Upload Signature'}
              </button>
            </div>
          </div>
        </div>

        {/* Save */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? 'Saving…' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
