import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { P2PCardSetting } from '../types';
import { RefreshCw, Save, CheckCircle2 } from 'lucide-react';

export const CurrencyPage: React.FC = () => {
  const [card, setCard] = useState<P2PCardSetting | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchCard = async () => {
    try {
      const res = await api.get('/billing/card-details/');
      setCard(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCard();
  }, []);

  const handleSyncCBU = async () => {
    setSyncing(true);
    setSuccessMsg(null);
    try {
      const res = await api.post('/billing/admin/card-details/sync-cbu/');
      setCard((prev) => prev ? { ...prev, exchange_rate_usd_uzs: res.data.exchange_rate_usd_uzs, last_cbu_sync: res.data.last_cbu_sync } : null);
      setSuccessMsg(`Markaziy Bank (CBU) rasmiy kursi muvaffaqiyatli yuklandi: ${res.data.exchange_rate_usd_uzs} UZS`);
    } catch (e: any) {
      alert("CBU kursini yangilashda xatolik");
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!card) return;
    setSaving(true);
    setSuccessMsg(null);
    try {
      const res = await api.post('/billing/admin/card-details/', card);
      setCard(res.data);
      setSuccessMsg("Karta va kurs sozlamalari muvaffaqiyatli saqlandi!");
    } catch (e: any) {
      alert("Saqlashda xatolik yuz berdi");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      
      {/* Header */}
      <div className="border-b border-white/10 pb-5">
        <h2 className="text-2xl font-black text-white font-['Unbounded',sans-serif]">
          Valyuta Kursi va P2P Karta Sozlamalari
        </h2>
        <span className="text-xs font-medium text-[#7e95b7] font-mono">
          O‘zbekiston Markaziy Banki (CBU) kursi integratsiyasi va to‘lovlarni qabul qiluvchi Uzcard / Humo karta
        </span>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 p-4 text-xs text-emerald-300 animate-fade-in font-mono">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {card && (
        <div className="rounded-3xl border border-white/10 bg-[#0c1427]/85 backdrop-blur-xl p-6 sm:p-8 shadow-2xl space-y-6">
          
          {/* CBU Sync Box */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-cyan-500/30 bg-cyan-950/20 p-5 shadow-inner">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-300 block mb-1 font-mono">
                Markaziy Bank (CBU) Jonli Kursi
              </span>
              <div className="text-2xl font-black text-white font-mono">
                1 USD = {Number(card.exchange_rate_usd_uzs).toLocaleString()} UZS
              </div>
              <span className="text-[11px] text-[#7e95b7] mt-1 block font-mono">
                Oxirgi sinxronlash: {card.last_cbu_sync ? new Date(card.last_cbu_sync).toLocaleString('uz-UZ') : 'Hali qilinmagan'}
              </span>
            </div>

            <button
              onClick={handleSyncCBU}
              disabled={syncing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:from-cyan-400 hover:to-blue-500 transition disabled:opacity-50 cursor-pointer shadow-lg shadow-cyan-500/25"
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Olinmoqda...' : 'Hozir Sinxronlash'}</span>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSaveCard} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                Qabul Qiluvchi Karta Raqami:
              </label>
              <input
                type="text"
                value={card.card_number}
                onChange={(e) => setCard({ ...card, card_number: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-3 px-4 text-sm text-white font-mono font-bold focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                Karta Egasining F.I.SH:
              </label>
              <input
                type="text"
                value={card.card_holder}
                onChange={(e) => setCard({ ...card, card_holder: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-3 px-4 text-sm text-white font-bold uppercase focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                Bank Nomi:
              </label>
              <input
                type="text"
                value={card.bank_name}
                onChange={(e) => setCard({ ...card, bank_name: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-3 px-4 text-sm text-white focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                Qo‘lda Belgilangan Valyuta Kursi (1 USD = X UZS):
              </label>
              <input
                type="number"
                step="0.01"
                value={card.exchange_rate_usd_uzs}
                onChange={(e) => setCard({ ...card, exchange_rate_usd_uzs: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-3 px-4 text-sm text-white font-mono font-bold focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 hover:from-cyan-400 hover:to-blue-500 transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-4 transform hover:-translate-y-0.5"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saqlanmoqda...' : 'Sozlamalarni Saqlash'}</span>
            </button>
          </form>

        </div>
      )}

    </div>
  );
};
