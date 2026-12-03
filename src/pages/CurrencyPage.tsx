import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { P2PCardSetting } from '../types';
import { RefreshCw, Save, CheckCircle2, Plus, Edit2, Trash2, CreditCard, Wallet, X, Check, AlertCircle } from 'lucide-react';

export const CurrencyPage: React.FC = () => {
  const [methods, setMethods] = useState<P2PCardSetting[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Edit / Add modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Partial<P2PCardSetting> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [modalSaving, setModalSaving] = useState(false);

  const fetchMethods = async () => {
    setLoading(true);
    try {
      const res = await api.get('/billing/admin/card-details/');
      if (Array.isArray(res.data)) {
        setMethods(res.data);
      } else if (res.data && res.data.methods) {
        setMethods(res.data.methods);
      } else if (res.data) {
        setMethods([res.data]);
      }
    } catch (e: any) {
      console.error(e);
      // Fallback to client endpoint if admin endpoint had issue
      try {
        const fallback = await api.get('/billing/card-details/');
        if (fallback.data?.methods) {
          setMethods(fallback.data.methods);
        } else if (fallback.data) {
          setMethods([fallback.data]);
        }
      } catch (err) {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMethods();
  }, []);

  const handleSyncCBU = async () => {
    setSyncing(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const res = await api.post('/billing/admin/card-details/sync-cbu/');
      const syncedRate = res.data.exchange_rate_usd_uzs || res.data.cbu_rate || '';
      setSuccessMsg(`Markaziy Bank (CBU) rasmiy kursi muvaffaqiyatli barcha to‘lov usullariga yuklandi: ${syncedRate} UZS`);
      if (res.data.methods) {
        setMethods(res.data.methods);
      } else {
        fetchMethods();
      }
    } catch (e: any) {
      setErrorMsg("CBU kursini yangilashda xatolik yuz berdi");
    } finally {
      setSyncing(false);
    }
  };

  const handleOpenAddModal = () => {
    const currentRate = methods[0]?.exchange_rate_usd_uzs || '12800.00';
    setEditingCard({
      payment_type: 'UZCARD',
      card_number: '',
      card_holder: '',
      bank_name: '',
      exchange_rate_usd_uzs: currentRate,
      auto_sync_cbu: true,
      cbu_spread_uzs: '0.00',
      is_active: true,
    });
    setIsNew(true);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (method: P2PCardSetting) => {
    setEditingCard({ ...method });
    setIsNew(false);
    setIsModalOpen(true);
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCard) return;
    setModalSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const payload = isNew ? { ...editingCard, action: 'create' } : editingCard;
      await api.post('/billing/admin/card-details/', payload);
      setSuccessMsg(isNew ? "Yangi to‘lov usuli muvaffaqiyatli qo‘shildi!" : "To‘lov usuli muvaffaqiyatli yangilandi!");
      setIsModalOpen(false);
      fetchMethods();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || "Saqlashda xatolik yuz berdi");
    } finally {
      setModalSaving(false);
    }
  };

  const handleToggleActive = async (method: P2PCardSetting) => {
    try {
      await api.post('/billing/admin/card-details/', {
        id: method.id,
        is_active: !method.is_active,
      });
      fetchMethods();
    } catch (err) {
      alert("Holatni o‘zgartirishda xatolik");
    }
  };

  const handleDeleteMethod = async (id: number) => {
    if (!window.confirm("Haqiqatan ham ushbu to‘lov usulini o‘chirmoqchimisiz?")) return;
    try {
      await api.delete(`/billing/admin/card-details/?id=${id}`);
      setSuccessMsg("To‘lov usuli muvaffaqiyatli o‘chirildi.");
      fetchMethods();
    } catch (err) {
      alert("O‘chirishda xatolik yuz berdi");
    }
  };

  const primaryRate = methods[0]?.exchange_rate_usd_uzs || '12800.00';
  const lastSyncDate = methods[0]?.last_cbu_sync;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="border-b border-white/10 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white font-['Unbounded',sans-serif]">
            To‘lov Tizimlari va Valyuta Kursi
          </h2>
          <span className="text-xs font-medium text-[#7e95b7] font-mono">
            O‘zbekiston Markaziy Banki (CBU) kursi integratsiyasi va barcha to‘lov usullarini (UZCARD, VISA, PAYNET, USDT) boshqarish
          </span>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:from-emerald-400 hover:to-teal-500 transition shadow-lg shadow-emerald-500/25 cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Yangi To‘lov Usulini Qo‘shish</span>
        </button>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 p-4 text-xs text-emerald-300 animate-fade-in font-mono">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-2xl bg-rose-950/40 border border-rose-500/30 p-4 text-xs text-rose-300 animate-fade-in font-mono">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* CBU Sync Box */}
      <div className="rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-[#0c1427] to-cyan-950/20 backdrop-blur-xl p-6 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-300 block mb-1 font-mono">
            Markaziy Bank (CBU) Jonli Kursi
          </span>
          <div className="text-3xl font-black text-white font-mono">
            1 USD = {Number(primaryRate).toLocaleString()} UZS
          </div>
          <span className="text-xs text-[#7e95b7] mt-1.5 block font-mono">
            Oxirgi sinxronlash: {lastSyncDate ? new Date(lastSyncDate).toLocaleString('uz-UZ') : 'Hali qilinmagan'}
          </span>
        </div>

        <button
          onClick={handleSyncCBU}
          disabled={syncing}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 text-xs font-bold text-white hover:from-cyan-400 hover:to-blue-500 transition disabled:opacity-50 cursor-pointer shadow-lg shadow-cyan-500/25"
        >
          <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
          <span>{syncing ? 'Sinxronlanmoqda...' : 'CBU Kursini Yangilash'}</span>
        </button>
      </div>

      {/* Methods List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white font-['Unbounded',sans-serif]">
            Faol To‘lov Rekvizitlari ({methods.length})
          </h3>
          <span className="text-xs text-[#7e95b7] font-mono">
            Mijoz depozit oynasida tanlashi mumkin bo‘lgan usullar
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {methods.map((m) => {
            const isUsdt = m.payment_type === 'USDT' || m.bank_name?.toLowerCase().includes('usdt');
            return (
              <div
                key={m.id}
                className={`rounded-2xl border p-5 backdrop-blur-xl transition space-y-3 flex flex-col justify-between ${
                  m.is_active
                    ? 'border-white/10 bg-[#0c1427]/85 shadow-lg'
                    : 'border-white/5 bg-[#080d1a]/50 opacity-60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-bold uppercase bg-white/10 text-cyan-300 border border-white/10">
                      {isUsdt ? <Wallet className="h-3.5 w-3.5 text-cyan-400" /> : <CreditCard className="h-3.5 w-3.5 text-emerald-400" />}
                      <span>{m.payment_type || 'KARTA'}</span>
                    </span>

                    <button
                      onClick={() => handleToggleActive(m)}
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold cursor-pointer transition ${
                        m.is_active
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                          : 'bg-white/10 text-[#7e95b7] border border-white/15 hover:bg-white/20'
                      }`}
                    >
                      {m.is_active ? '● FAOL' : '○ NOFAOL'}
                    </button>
                  </div>

                  <div className="font-mono text-sm sm:text-base font-bold text-white tracking-wider break-all select-all">
                    {m.card_number}
                  </div>

                  <div className="text-xs text-[#a3b8d8] mt-1">
                    <strong className="text-white font-medium">{m.card_holder}</strong> • {m.bank_name}
                  </div>

                  <div className="text-[11px] text-[#7e95b7] font-mono mt-2 pt-2 border-t border-white/5 flex items-center justify-between">
                    <span>Valyuta kursi:</span>
                    <span className="text-emerald-400 font-bold">1 USD = {Number(m.exchange_rate_usd_uzs).toLocaleString()} UZS</span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                  <button
                    onClick={() => handleOpenEditModal(m)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-cyan-300 transition cursor-pointer"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    <span>Tahrirlash</span>
                  </button>
                  <button
                    onClick={() => handleDeleteMethod(m.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-xs font-bold text-rose-400 transition cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>O‘chirish</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit / Add Modal */}
      {isModalOpen && editingCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg rounded-3xl border border-white/15 bg-[#0c1427] p-6 sm:p-7 shadow-2xl text-white space-y-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 p-2 text-[#7e95b7] hover:text-white rounded-xl hover:bg-white/10 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <div className="h-10 w-10 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 flex items-center justify-center">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white font-['Unbounded',sans-serif]">
                  {isNew ? "Yangi To‘lov Usulini Qo‘shish" : "To‘lov Usulini Tahrirlash"}
                </h4>
                <span className="text-xs text-[#7e95b7] font-mono">
                  Mijozlarga ko‘rinadigan karta va hamyon ma'lumotlari
                </span>
              </div>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                    To‘lov Turi:
                  </label>
                  <select
                    value={editingCard.payment_type || 'UZCARD'}
                    onChange={(e) => setEditingCard({ ...editingCard, payment_type: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-2.5 px-3 text-xs text-white font-mono focus:border-cyan-500 focus:outline-none"
                  >
                    <option value="UZCARD">UZCARD / HUMO</option>
                    <option value="VISA">VISA / MASTERCARD</option>
                    <option value="PAYNET">PAYNET KARTA</option>
                    <option value="USDT">USDT (TRC 20)</option>
                    <option value="BOSHQA">BOSHQA</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                    Tizim / Bank Nomi:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Masalan: UZCARD / HUMO"
                    value={editingCard.bank_name || ''}
                    onChange={(e) => setEditingCard({ ...editingCard, bank_name: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-2.5 px-3 text-xs text-white focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                  Karta / Hamyon Raqami:
                </label>
                <input
                  type="text"
                  required
                  placeholder="5614 6835 1622 0100 yoki TRC-20 address"
                  value={editingCard.card_number || ''}
                  onChange={(e) => setEditingCard({ ...editingCard, card_number: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-2.5 px-3 text-xs text-white font-mono font-bold focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                  Karta Egasining F.I.SH:
                </label>
                <input
                  type="text"
                  required
                  placeholder="Vaisova M"
                  value={editingCard.card_holder || ''}
                  onChange={(e) => setEditingCard({ ...editingCard, card_holder: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-2.5 px-3 text-xs text-white font-bold uppercase focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                    Valyuta Kursi (1 USD = X UZS):
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingCard.exchange_rate_usd_uzs || '12800.00'}
                    onChange={(e) => setEditingCard({ ...editingCard, exchange_rate_usd_uzs: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-2.5 px-3 text-xs text-white font-mono font-bold focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 text-xs font-mono text-[#a3b8d8] cursor-pointer pb-2">
                    <input
                      type="checkbox"
                      checked={editingCard.is_active ?? true}
                      onChange={(e) => setEditingCard({ ...editingCard, is_active: e.target.checked })}
                      className="rounded accent-emerald-500 h-4 w-4"
                    />
                    <span>Faol usul (saytda ko‘rsatish)</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-[#7e95b7] transition cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={modalSaving}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-bold text-white shadow-lg shadow-cyan-500/25 transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Save className="h-4 w-4" />
                  <span>{modalSaving ? 'Saqlanmoqda...' : 'Saqlash'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
