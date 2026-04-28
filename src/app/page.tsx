'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Receipt, Plus, Settings, TrendingUp,
  Users, IndianRupee, FileText, ArrowRight,
  Calendar, CheckCircle2
} from 'lucide-react';

interface ReceiptRow {
  id: number;
  receipt_number: string;
  donor_name: string;
  amount: number;
  donation_date: string;
  payment_mode: string;
  donation_type: string;
  created_at: string;
}

interface Stats {
  total: number;
  totalAmount: number;
  thisMonth: number;
  thisMonthAmount: number;
}

export default function DashboardPage() {
  const [recent, setRecent] = useState<ReceiptRow[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, totalAmount: 0, thisMonth: 0, thisMonthAmount: 0 });
  const [ngoName, setNgoName] = useState('');

  useEffect(() => {
    async function load() {
      const [receiptRes, settingsRes] = await Promise.all([
        fetch('/api/receipts'),
        fetch('/api/settings'),
      ]);
      const receipts: ReceiptRow[] = await receiptRes.json();
      const settings = await settingsRes.json();
      setNgoName(settings.name || 'Your NGO');

      const now = new Date();
      const thisMonth = receipts.filter(r => {
        const d = new Date(r.donation_date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      });

      setStats({
        total: receipts.length,
        totalAmount: receipts.reduce((s, r) => s + r.amount, 0),
        thisMonth: thisMonth.length,
        thisMonthAmount: thisMonth.reduce((s, r) => s + r.amount, 0),
      });

      setRecent(receipts.slice(0, 6));
    }
    load();
  }, []);

  const formatINR = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  const statCards = [
    { label: 'Total Receipts', value: stats.total, icon: Receipt, color: 'from-blue-500 to-blue-600', sub: 'All time' },
    { label: 'Total Donations', value: formatINR(stats.totalAmount), icon: IndianRupee, color: 'from-emerald-500 to-emerald-600', sub: 'All time' },
    { label: 'This Month', value: stats.thisMonth, icon: Calendar, color: 'from-violet-500 to-violet-600', sub: 'Receipts' },
    { label: 'Monthly Amount', value: formatINR(stats.thisMonthAmount), icon: TrendingUp, color: 'from-orange-500 to-orange-600', sub: 'This month' },
  ];

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
          <p className="text-slate-500 mt-0.5 text-sm">{ngoName} — Admin Dashboard</p>
        </div>
        <Link
          href="/receipts/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium transition-colors shadow-sm"
        >
          <Plus size={16} />
          New Receipt
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map(({ label, value, icon: Icon, color, sub }) => (
          <div key={label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium">{label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
                <p className="text-xs text-slate-400 mt-1">{sub}</p>
              </div>
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center flex-shrink-0`}>
                <Icon className="text-white" size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { href: '/receipts/new', icon: Plus, title: 'Create Receipt', desc: 'Issue a new donation receipt', color: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' },
          { href: '/receipts', icon: FileText, title: 'View Receipts', desc: 'Browse and search all receipts', color: 'bg-blue-50 text-blue-700 hover:bg-blue-100' },
          { href: '/settings', icon: Settings, title: 'NGO Settings', desc: 'Update organization details', color: 'bg-violet-50 text-violet-700 hover:bg-violet-100' },
        ].map(({ href, icon: Icon, title, desc, color }) => (
          <Link key={href} href={href} className={`flex items-center gap-4 p-5 rounded-2xl ${color} transition-colors group`}>
            <div className="w-10 h-10 rounded-xl bg-white/70 flex items-center justify-center flex-shrink-0 shadow-sm">
              <Icon size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">{title}</p>
              <p className="text-xs opacity-70 mt-0.5">{desc}</p>
            </div>
            <ArrowRight size={16} className="opacity-40 group-hover:opacity-70 transition-opacity flex-shrink-0" />
          </Link>
        ))}
      </div>

      {/* Recent Receipts */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-slate-400" />
            <h2 className="font-semibold text-slate-800 text-sm">Recent Receipts</h2>
          </div>
          <Link href="/receipts" className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
            View all <ArrowRight size={12} />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Receipt size={32} className="text-slate-200 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">No receipts yet. Create your first one!</p>
            <Link href="/receipts/new" className="mt-3 inline-flex items-center gap-1.5 text-emerald-600 text-sm font-medium hover:underline">
              <Plus size={14} /> Create Receipt
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {recent.map((r) => (
              <Link key={r.id} href={`/receipts/${r.id}`} className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50 transition-colors group">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 size={16} className="text-emerald-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-slate-800 text-sm truncate">{r.donor_name}</p>
                    <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full shrink-0">{r.donation_type}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{r.receipt_number} · {r.payment_mode}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-semibold text-slate-800 text-sm">{formatINR(r.amount)}</p>
                  <p className="text-xs text-slate-400">{r.donation_date}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
