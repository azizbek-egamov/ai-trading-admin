import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { WithdrawalRequest } from '../types';
import {
  Copy,
  Check,
  Search,
  CheckCircle2,
  XCircle,
  Clock
} from 'lucide-react';

export const WithdrawalsPage: React.FC = () => {
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'PAID' | 'REJECTED'>('PENDING');
  const [search, setSearch] = useState('');
  const [copiedCard, setCopiedCard] = useState<string | null>(null);

  const fetchWithdrawals = async () => {
    try {
      const url = filter === 'ALL' ? '/billing/admin/withdrawals/' : `/billing/admin/withdrawals/?status=${filter}`;
      const res = await api.get(url);
      setWithdrawals(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchWithdrawals();
  }, [filter]);

  const handleCopyCard = (card: string) => {
    navigator.clipboard.writeText(card.replace(/\s/g, ''));
    setCopiedCard(card);
    setTimeout(() => setCopiedCard(null), 2000);
  };

  const handleProcess = async (id: number, action: 'approve' | 'reject') => {
    const promptMsg = action === 'approve'
      ? "Mablag‘ investor kartasiga to‘liq o‘tkazildimi? 'PAID' statusiga o‘tkazilsinmi?"
      : "Pul yechish arizasini rad etish sababini kiriting:";
    
    if (action === 'approve') {
      if (!window.confirm(promptMsg)) return;
      try {
        await api.post(`/billing/admin/withdrawals/${id}/process/`, { action: 'approve' });
        alert("To‘lov tasdiqlandi va investorga bildirishnoma yuborildi!");
        fetchWithdrawals();
      } catch (e: any) {
        alert(e.response?.data?.error || "Xatolik");
      }
    } else {
      const reason = prompt(promptMsg);
      if (!reason) return;
      try {
        await api.post(`/billing/admin/withdrawals/${id}/process/`, { action: 'reject', admin_notes: reason });
        alert("Ariza rad etildi.");
        fetchWithdrawals();
      } catch (e: any) {
        alert(e.response?.data?.error || "Xatolik");
      }
    }
  };

  const filtered = withdrawals.filter((w) =>
    w.user_name.toLowerCase().includes(search.toLowerCase()) ||
    w.user_phone.includes(search) ||
    w.target_card_number.includes(search) ||
    w.withdrawal_id.includes(search)
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h2 className="text-2xl font-black text-white font-['Unbounded',sans-serif]">
            Pul Yechish va Chiqimlar (Payouts Desk)
          </h2>
          <span className="text-xs font-semibold text-[#7e95b7] font-mono">
            Investorlarning daromadlarini ularning bank kartalariga o‘tkazib berish
          </span>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 rounded-2xl border border-white/10 bg-[#080d1a] p-1 shadow-inner">
          {(['PENDING', 'PAID', 'REJECTED', 'ALL'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                filter === tab
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/25 font-black'
                  : 'text-[#8fa2c6] hover:text-white'
              }`}
            >
              {tab === 'PENDING' && 'Kutilmoqda'}
              {tab === 'PAID' && 'To‘langan'}
              {tab === 'REJECTED' && 'Rad etilgan'}
              {tab === 'ALL' && 'Barchasi'}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-[#5d7396]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ism, telefon, karta yoki Ariza ID..."
          className="w-full rounded-2xl border border-white/15 bg-[#080d1a] py-3 pl-10 pr-4 text-xs font-bold text-white placeholder-[#5d7396] focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
        />
      </div>

      {/* Table */}
      <div className="rounded-3xl border border-white/10 bg-[#0c1427]/85 backdrop-blur-xl shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="border-b border-white/10 bg-[#080d1a] uppercase tracking-wider text-[#8fa2c6] font-mono text-[11px]">
              <tr>
                <th className="py-4 px-5">Ariza ID</th>
                <th className="py-4 px-5">Investor</th>
                <th className="py-4 px-5">Manba</th>
                <th className="py-4 px-5">Summa (USD)</th>
                <th className="py-4 px-5">Qabul Qiluvchi Karta</th>
                <th className="py-4 px-5">Status</th>
                <th className="py-4 px-5 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-medium text-[#d6e3f8]">
              {filtered.map((w) => (
                <tr key={w.id} className="hover:bg-white/[0.04] transition">
                  <td className="py-4 px-5 font-mono font-bold text-cyan-400">
                    {w.withdrawal_id}
                  </td>
                  <td className="py-4 px-5">
                    <strong className="block text-white">{w.user_name}</strong>
                    <span className="text-[11px] text-[#7e95b7] font-mono">{w.user_phone}</span>
                  </td>
                  <td className="py-4 px-5">
                    {w.from_wallet ? (
                      <span className="rounded-lg bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        Hamyon
                      </span>
                    ) : (
                      <span className="rounded-lg bg-cyan-500/15 border border-cyan-500/30 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                        {w.source_pool_name || 'Pool'}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-5 font-mono font-black text-rose-400 text-sm">
                    ${w.amount_usd}
                  </td>
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-2">
                      <div>
                        <span className="font-mono font-bold text-white block text-xs">
                          {w.target_card_number}
                        </span>
                        <span className="text-[11px] text-[#8fa2c6] uppercase font-semibold">
                          {w.target_card_holder || "—"}
                        </span>
                      </div>
                      <button
                        onClick={() => handleCopyCard(w.target_card_number)}
                        className="rounded-lg p-1.5 text-[#8fa2c6] hover:text-white hover:bg-white/10 transition cursor-pointer"
                        title="Kartadan nusxa olish"
                      >
                        {copiedCard === w.target_card_number ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="py-4 px-5">
                    {w.status === 'PAID' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                        To‘langan
                      </span>
                    )}
                    {w.status === 'REJECTED' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-0.5 text-[11px] font-bold text-rose-300">
                        <XCircle className="h-3 w-3 text-rose-400" />
                        Rad etilgan
                      </span>
                    )}
                    {w.status === 'PENDING' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                        <Clock className="h-3 w-3 text-amber-400" />
                        Kutilmoqda
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-5 text-right">
                    {w.status === 'PENDING' && (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleProcess(w.id, 'approve')}
                          className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 px-3.5 py-1.5 font-bold text-white shadow-md shadow-cyan-950/40 transition cursor-pointer"
                          title="To‘lovni amalga oshirish"
                        >
                          To‘landi
                        </button>
                        <button
                          onClick={() => handleProcess(w.id, 'reject')}
                          className="rounded-xl bg-rose-500/15 border border-rose-500/30 hover:bg-rose-500/25 px-3 py-1.5 font-bold text-rose-300 transition cursor-pointer"
                          title="Rad etish"
                        >
                          Rad etish
                        </button>
                      </div>
                    )}
                    {w.status !== 'PENDING' && (
                      <span className="text-[11px] text-[#7e95b7] font-mono">
                        {new Date(w.created_at).toLocaleDateString('uz-UZ')}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="p-8 text-center text-xs text-[#7e95b7] font-mono">
            Ushbu filtr bo‘yicha arizalar topilmadi.
          </div>
        )}
      </div>

    </div>
  );
};
