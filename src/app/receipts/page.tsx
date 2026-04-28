'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Plus, Search, Download, Eye, Trash2, Receipt,
  ArrowUpDown, Filter, X
} from 'lucide-react';

interface ReceiptRow {
  id: number;
  receipt_number: string;
  donor_name: string;
  mobile: string;
  email: string;
  amount: number;
  donation_type: string;
  purpose: string;
  donation_date: string;
  payment_mode: string;
  created_at: string;
}

export default function ReceiptsPage() {
  const [receipts, setReceipts] = useState<ReceiptRow[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [filterType, setFilterType] = useState('');

  const load = useCallback(async (q = '', type = '') => {
    setLoading(true);
    try {
      const res = await fetch(`/api/receipts?q=${encodeURIComponent(q)}`);
      let data: ReceiptRow[] = await res.json();
      if (type) data = data.filter(r => r.donation_type === type);
      setReceipts(data);
    } catch {
      setReceipts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(query, filterType); }, [load, query, filterType]);

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this receipt? This cannot be undone.')) return;
    setDeleting(id);
    await fetch(`/api/receipts/${id}`, { method: 'DELETE' });
    setReceipts(r => r.filter(x => x.id !== id));
    setDeleting(null);
  };

  const formatINR = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  const totalAmount = receipts.reduce((s, r) => s + r.amount, 0);

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Receipts</h1>
          <p className="text-slate-500 text-sm mt-0.5">{receipts.length} receipts · {formatINR(totalAmount)} total</p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/api/receipts/export-csv"
            className="flex items-center gap-2 px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <Download size={15} />
            Export CSV
          </a>
          <Link
            href="/receipts/new"
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium transition-colors shadow-sm"
          >
            <Plus size={16} />
            New Receipt
          </Link>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-48 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search by name, receipt no, or mobile…"
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400 transition-all"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X size={14} />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-slate-400" />
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            className="text-sm border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400"
          >
            <option value="">All Types</option>
            <option value="General">General</option>
            <option value="Corpus">Corpus</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center">
            <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-slate-400 text-sm">Loading receipts…</p>
          </div>
        ) : receipts.length === 0 ? (
          <div className="py-16 text-center">
            <Receipt size={36} className="text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500 font-medium text-sm">No receipts found</p>
            <p className="text-slate-400 text-xs mt-1">
              {query ? 'Try a different search term' : 'Create your first receipt to get started'}
            </p>
            {!query && (
              <Link href="/receipts/new" className="mt-4 inline-flex items-center gap-1.5 text-emerald-600 text-sm font-medium hover:underline">
                <Plus size={14} /> New Receipt
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['Receipt No', 'Donor', 'Mobile', 'Date', 'Type', 'Amount', 'Mode', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                      <span className="flex items-center gap-1">
                        {h}
                        {['Donor', 'Amount', 'Date'].includes(h) && <ArrowUpDown size={11} className="text-slate-300" />}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {receipts.map(r => (
                  <tr key={r.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-4 py-3.5">
                      <span className="font-mono text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg">{r.receipt_number}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-800 truncate max-w-[160px]">{r.donor_name}</p>
                      {r.email && <p className="text-xs text-slate-400 truncate max-w-[160px]">{r.email}</p>}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 text-xs font-mono">{r.mobile}</td>
                    <td className="px-4 py-3.5 text-slate-500 text-xs whitespace-nowrap">{r.donation_date}</td>
                    <td className="px-4 py-3.5">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        r.donation_type === 'Corpus'
                          ? 'bg-violet-50 text-violet-700'
                          : 'bg-sky-50 text-sky-700'
                      }`}>
                        {r.donation_type}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-800 whitespace-nowrap">{formatINR(r.amount)}</td>
                    <td className="px-4 py-3.5">
                      <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{r.payment_mode}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <Link href={`/receipts/${r.id}`} className="p-1.5 hover:bg-emerald-50 rounded-lg text-emerald-600 transition-colors" title="View">
                          <Eye size={15} />
                        </Link>
                        <button
                          onClick={() => handleDelete(r.id)}
                          disabled={deleting === r.id}
                          className="p-1.5 hover:bg-red-50 rounded-lg text-red-500 transition-colors disabled:opacity-40"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
