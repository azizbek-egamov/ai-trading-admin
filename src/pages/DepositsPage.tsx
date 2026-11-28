import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { DepositRequest } from '../types';
import { ReceiptViewer } from '../components/ReceiptViewer';
import {
  CheckCircle2,
  XCircle,
  Eye,
  Search,
  Clock,
  ShieldCheck
} from 'lucide-react';

export const DepositsPage: React.FC = () => {
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');
  const [search, setSearch] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);
  const [, setLoading] = useState(true);

  const fetchDeposits = async () => {
    try {
      const url = filter === 'ALL' ? '/billing/admin/deposits/' : `/billing/admin/deposits/?status=${filter}`;
      const res = await api.get(url);
      setDeposits(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeposits();
  }, [filter]);

  const handleApprove = async (id: number) => {
    if (!window.confirm("Haqiqatan ham ushbu depozitni tasdiqlab, investor balansiga Units qo‘shasizmi?")) return;
    try {
      await api.post(`/billing/admin/deposits/${id}/approve/`);
      alert("Depozit tasdiqlandi va Units berildi!");
      fetchDeposits();
    } catch (err: any) {
      alert(err.response?.data?.error || "Xatolik yuz berdi");
    }
  };

  const handleReject = async (id: number) => {
    const reason = prompt("Rad etish sababini kiriting (masalan: Chekdagi summa xato yoki soxta):");
    if (!reason) return;
    try {
      await api.post(`/billing/admin/deposits/${id}/reject/`, { notes: reason });
      alert("Depozit arizasi rad etildi.");
      fetchDeposits();
    } catch (err: any) {
      alert(err.response?.data?.error || "Xatolik yuz berdi");
    }
  };

  const filtered = deposits.filter((d) =>
    d.user_name.toLowerCase().includes(search.toLowerCase()) ||
    d.user_phone.includes(search) ||
    d.deposit_id.includes(search)
  );

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-2xl font-black text-slate-900">
            P2P Depozitlar va Kassa Nazorati
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            Investorlar kiritgan cheklarni tekshirish, tasdiqlash va Units hisoblash
          </span>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-100 p-1">
          {(['PENDING', 'APPROVED', 'REJECTED', 'ALL'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                filter === tab
                  ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'PENDING' && 'Kutilmoqda'}
              {tab === 'APPROVED' && 'Tasdiqlangan'}
              {tab === 'REJECTED' && 'Rad etilgan'}
              {tab === 'ALL' && 'Barchasi'}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ism, telefon yoki Depozit ID orqali qidirish..."
          className="w-full rounded-2xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-xs font-bold text-slate-900 placeholder-slate-400 focus:border-amber-500 focus:outline-none shadow-xs"
        />
      </div>

      {/* Deposits Table */}
      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="border-b border-slate-200 bg-slate-50 uppercase tracking-wider text-slate-500 font-bold">
              <tr>
                <th className="py-4 px-5">Depozit ID</th>
                <th className="py-4 px-5">Investor</th>
                <th className="py-4 px-5">Yo‘nalish</th>
                <th className="py-4 px-5">Summa (USD)</th>
                <th className="py-4 px-5">Summa (UZS)</th>
                <th className="py-4 px-5">Chek</th>
                <th className="py-4 px-5">Status</th>
                <th className="py-4 px-5 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50 transition">
                  <td className="py-4 px-5 font-mono font-bold text-slate-900">
                    {d.deposit_id}
                  </td>
                  <td className="py-4 px-5">
                    <strong className="block text-slate-900">{d.user_name}</strong>
                    <span className="text-[11px] text-slate-500 font-mono">{d.user_phone}</span>
                  </td>
                  <td className="py-4 px-5">
                    {d.credit_to_wallet ? (
                      <span className="rounded-lg bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        Hamyon
                      </span>
                    ) : (
                      <span className="rounded-lg bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                        {d.target_pool_name || 'Pool'}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-5 font-mono font-black text-emerald-700 text-sm">
                    ${d.amount_usd}
                  </td>
                  <td className="py-4 px-5 font-mono text-slate-600">
                    {Number(d.amount_uzs).toLocaleString()} UZS
                  </td>
                  <td className="py-4 px-5">
                    {d.receipt_image ? (
                      <button
                        onClick={() => setSelectedReceipt(d.receipt_image)}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-slate-700 hover:text-slate-900 hover:bg-slate-50 transition shadow-2xs cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5 text-amber-600" />
                        <span>Chek</span>
                      </button>
                    ) : (
                      <span className="text-slate-400 text-[11px]">Yo‘q</span>
                    )}
                  </td>
                  <td className="py-4 px-5">
                    {d.status === 'APPROVED' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        Tasdiqlangan
                      </span>
                    )}
                    {d.status === 'REJECTED' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-bold text-rose-800">
                        <XCircle className="h-3 w-3 text-rose-600" />
                        Rad etilgan
                      </span>
                    )}
                    {d.status === 'PENDING' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                        <Clock className="h-3 w-3 text-amber-600" />
                        Kutilmoqda
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-5 text-right">
                    {d.status === 'PENDING' && (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleApprove(d.id)}
                          className="flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 font-bold text-white shadow-xs transition cursor-pointer"
                          title="Tasdiqlash va Units berish"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>Tasdiqlash</span>
                        </button>
                        <button
                          onClick={() => handleReject(d.id)}
                          className="flex items-center gap-1 rounded-xl bg-rose-50 border border-rose-200 hover:bg-rose-100 px-3 py-1.5 font-bold text-rose-700 transition cursor-pointer"
                          title="Rad etish"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Rad etish</span>
                        </button>
                      </div>
                    )}
                    {d.status !== 'PENDING' && (
                      <span className="text-[11px] text-slate-400 font-mono">
                        {new Date(d.created_at).toLocaleDateString('uz-UZ')}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="p-8 text-center text-xs text-slate-500 font-bold">
            Ushbu filtr bo‘yicha depozitlar topilmadi.
          </div>
        )}
      </div>

      {/* Fullscreen Receipt Modal */}
      <ReceiptViewer
        imageUrl={selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />

    </div>
  );
};
