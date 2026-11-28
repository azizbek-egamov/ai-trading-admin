import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { P2PCardSetting } from '../types';
import { Coins, RefreshCw, Save, CheckCircle2, AlertCircle } from 'lucide-react';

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
      <div className="border-b border-slate-200 pb-5">
        <h2 className="text-2xl font-black text-slate-900">
          Valyuta Kursi va P2P Karta Sozlamalari
        </h2>
        <span className="text-xs font-medium text-slate-500">
          O‘zbekiston Markaziy Banki (CBU) kursi integratsiyasi va to‘lovlarni qabul qiluvchi Uzcard / Humo karta
        </span>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-800 animate-fade-in">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {card && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          
          {/* CBU Sync Box */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800 block mb-1">
                Markaziy Bank (CBU) Jonli Kursi
              </span>
              <div className="text-2xl font-black text-slate-900 font-mono">
                1 USD = {Number(card.exchange_rate_usd_uzs).toLocaleString()} UZS
              </div>
              <span className="text-[11px] text-slate-500 mt-1 block">
                Oxirgi sinxronlash: {card.last_cbu_sync ? new Date(card.last_cbu_sync).toLocaleString('uz-UZ') : 'Hali qilinmagan'}
              </span>
            </div>

            <button
              onClick={handleSyncCBU}
              disabled={syncing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-400 transition disabled:opacity-50 cursor-pointer shadow-sm"
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Olinmoqda...' : 'Hozir Sinxronlash'}</span>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSaveCard} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Qabul Qiluvchi Karta Raqami:
              </label>
              <input
                type="text"
                value={card.card_number}
                onChange={(e) => setCard({ ...card, card_number: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white py-3 px-4 text-sm text-slate-900 font-mono font-bold focus:border-amber-500 focus:outline-none shadow-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Karta Egasining F.I.SH:
              </label>
              <input
                type="text"
                value={card.card_holder}
                onChange={(e) => setCard({ ...card, card_holder: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white py-3 px-4 text-sm text-slate-900 font-bold uppercase focus:border-amber-500 focus:outline-none shadow-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Bank Nomi:
              </label>
              <input
                type="text"
                value={card.bank_name}
                onChange={(e) => setCard({ ...card, bank_name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white py-3 px-4 text-sm text-slate-900 focus:border-amber-500 focus:outline-none shadow-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Qo‘lda Belgilangan Valyuta Kursi (1 USD = X UZS):
              </label>
              <input
                type="number"
                step="0.01"
                value={card.exchange_rate_usd_uzs}
                onChange={(e) => setCard({ ...card, exchange_rate_usd_uzs: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white py-3 px-4 text-sm text-slate-900 font-mono font-bold focus:border-amber-500 focus:outline-none shadow-xs"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 py-3.5 text-sm font-black text-slate-950 shadow hover:from-amber-400 hover:to-amber-500 transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-4"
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
