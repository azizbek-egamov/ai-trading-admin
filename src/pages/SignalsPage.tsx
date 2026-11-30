import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useModalAnimation } from '../hooks/useModalAnimation';
import {
  Radio,
  Send,
  Plus,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Trash2,
  ExternalLink,
  RefreshCw,
  Sparkles,
  Info,
  X
} from 'lucide-react';

interface TradingSignal {
  id: number;
  pair: string;
  action: 'BUY' | 'SELL' | 'BUY_LIMIT' | 'SELL_LIMIT';
  action_display: string;
  timeframe: string;
  entry_price: string;
  stop_loss: string;
  take_profit_1: string;
  take_profit_2: string | null;
  take_profit_3: string | null;
  risk_reward: string;
  status: 'ACTIVE' | 'TP1_HIT' | 'TP2_HIT' | 'TP3_HIT' | 'SL_HIT' | 'CLOSED' | 'CANCELLED';
  status_display: string;
  pips_result: number;
  notes: string;
  chart_url: string | null;
  telegram_message_id: number | null;
  telegram_channel: string;
  is_sent_to_telegram: boolean;
  telegram_sent_at: string | null;
  is_free: boolean;
  created_at: string;
  telegram_preview?: string;
}

interface SignalStats {
  total_signals: number;
  active_signals: number;
  wins: number;
  losses: number;
  win_rate: number;
  total_pips: number;
}

export const SignalsPage: React.FC = () => {
  const [signals, setSignals] = useState<TradingSignal[]>([]);
  const [stats, setStats] = useState<SignalStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // New Signal Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    pair: 'XAUUSD',
    action: 'BUY',
    timeframe: 'H1',
    entry_price: '',
    stop_loss: '',
    take_profit_1: '',
    take_profit_2: '',
    take_profit_3: '',
    risk_reward: '1:2.5',
    notes: '',
    telegram_channel: '@xorazmforex',
    auto_send_telegram: true,
  });

  // Status update modal
  const [statusModalSignal, setStatusModalSignal] = useState<TradingSignal | null>(null);
  const [newStatus, setNewStatus] = useState<string>('TP1_HIT');
  const [pipsInput, setPipsInput] = useState<number>(30);
  const [postTgUpdate, setPostTgUpdate] = useState<boolean>(true);

  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [resSignals, resStats] = await Promise.all([
        api.get('/signals/'),
        api.get('/signals/stats/'),
      ]);
      setSignals(resSignals.data.results || resSignals.data || []);
      setStats(resStats.data);
    } catch (err: any) {
      console.error(err);
      showNotification('error', 'Signallarni yuklashda xatolik yuz berdi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateSignal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.pair || !form.entry_price || !form.stop_loss || !form.take_profit_1) {
      showNotification('error', 'Iltimos, barcha majburiy maydonlarni to‘ldiring!');
      return;
    }

    try {
      setActionLoading(true);
      const payload: any = {
        ...form,
        entry_price: parseFloat(form.entry_price),
        stop_loss: parseFloat(form.stop_loss),
        take_profit_1: parseFloat(form.take_profit_1),
        take_profit_2: form.take_profit_2 ? parseFloat(form.take_profit_2) : null,
        take_profit_3: form.take_profit_3 ? parseFloat(form.take_profit_3) : null,
      };

      await api.post('/signals/', payload);
      showNotification('success', 'Yangi signal muvaffaqiyatli yaratildi va Telegramga yuborildi!');
      setModalOpen(false);
      setForm({
        pair: 'XAUUSD',
        action: 'BUY',
        timeframe: 'H1',
        entry_price: '',
        stop_loss: '',
        take_profit_1: '',
        take_profit_2: '',
        take_profit_3: '',
        risk_reward: '1:2.5',
        notes: '',
        telegram_channel: '@xorazmforex',
        auto_send_telegram: true,
      });
      loadData();
    } catch (err: any) {
      console.error(err);
      showNotification('error', err.response?.data?.error || 'Signalni yaratishda xatolik yuz berdi.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSendToTelegram = async (id: number) => {
    try {
      setActionLoading(true);
      const res = await api.post(`/signals/${id}/send_to_telegram/`);
      showNotification('success', res.data.message || 'Telegramga yuborildi!');
      loadData();
    } catch (err: any) {
      console.error(err);
      showNotification('error', err.response?.data?.message || 'Telegramga yuborishda xatolik yuz berdi.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusModalSignal) return;

    try {
      setActionLoading(true);
      await api.post(`/signals/${statusModalSignal.id}/update_status/`, {
        status: newStatus,
        pips_result: pipsInput,
        post_to_telegram: postTgUpdate,
      });
      showNotification('success', `Signal holati ${newStatus} ga yangilandi!`);
      setStatusModalSignal(null);
      loadData();
    } catch (err: any) {
      console.error(err);
      showNotification('error', 'Statusni yangilashda xatolik yuz berdi.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Haqiqatan ham ushbu signalni o'chirmoqchimisiz?")) return;
    try {
      await api.delete(`/signals/${id}/`);
      showNotification('success', 'Signal o‘chirildi.');
      loadData();
    } catch (err) {
      showNotification('error', 'O‘chirishda xatolik yuz berdi.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Notification Toast */}
      {notification && (
        <div
          className={`fixed top-24 right-6 z-50 flex items-center gap-2 rounded-2xl p-4 shadow-2xl text-xs font-bold text-white transition animate-fade-in ${
            notification.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          ) : (
            <AlertTriangle className="h-5 w-5 shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header with Title and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-inner">
              <Radio className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight font-['Unbounded',sans-serif]">
                Signallar Boshqaruvi & Telegram Integratsiyasi
              </h1>
              <p className="text-xs text-[#7e95b7] font-mono">
                Admin paneldan bitta bosishda Telegram kanalga signal va tahlil uzatish
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#080d1a] px-3.5 py-2.5 text-xs font-bold text-[#d6e3f8] hover:text-white hover:bg-white/5 shadow-inner transition cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Yangilash</span>
          </button>

          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/25 transition cursor-pointer transform hover:-translate-y-0.5"
          >
            <Plus className="h-4 w-4" />
            <span>Yangi Signal Berish</span>
          </button>
        </div>
      </div>

      {/* Stats Metric Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-white/10 bg-[#0c1427]/85 backdrop-blur-xl p-4 shadow-2xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7e95b7] block mb-1 font-mono">
              Jami Signallar:
            </span>
            <div className="text-2xl font-black font-mono text-white">
              {stats.total_signals} ta
            </div>
            <span className="text-[10px] text-[#8fa2c6] mt-1 block">Tizimda e'lon qilingan</span>
          </div>

          <div className="rounded-2xl border border-cyan-500/30 bg-cyan-950/20 backdrop-blur-xl p-4 shadow-2xl">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 font-mono">
                Faol Signallar:
              </span>
              <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
            </div>
            <div className="text-2xl font-black font-mono text-cyan-300">
              {stats.active_signals} ta
            </div>
            <span className="text-[10px] text-cyan-400 mt-1 block font-medium">Bozorda ochiq</span>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 backdrop-blur-xl p-4 shadow-2xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block mb-1 font-mono">
              Yutuq Ko‘rsatkichi (Winrate):
            </span>
            <div className="text-2xl font-black font-mono text-emerald-400">
              {stats.win_rate}%
            </div>
            <span className="text-[10px] text-emerald-300 mt-1 block font-mono">
              {stats.wins} yutuq / {stats.losses} zarar
            </span>
          </div>

          <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 backdrop-blur-xl p-4 shadow-2xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 block mb-1 font-mono">
              Jami Natija:
            </span>
            <div className="text-2xl font-black font-mono text-amber-400">
              {stats.total_pips > 0 ? `+${stats.total_pips}` : stats.total_pips} Pips
            </div>
            <span className="text-[10px] text-[#cbd5e1] mt-1 block font-medium">
              Ishlangan sof punktlar
            </span>
          </div>
        </div>
      )}

      {/* Signals List / Table */}
      <div className="rounded-3xl border border-white/10 bg-[#0c1427]/85 backdrop-blur-xl shadow-2xl overflow-hidden">
        <div className="border-b border-white/10 bg-[#080d1a] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white font-mono">
              Barcha Berilgan Signallar Ro‘yxati
            </span>
            <span className="rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 text-[10px] font-bold font-mono">
              {signals.length}
            </span>
          </div>
          <span className="text-[11px] font-medium text-[#7e95b7] font-mono">
            Telegram kanal: <strong className="text-cyan-400">@xorazmforex</strong>
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs font-bold text-[#7e95b7] font-mono">
            Signallar yuklanmoqda...
          </div>
        ) : signals.length === 0 ? (
          <div className="p-12 text-center">
            <Radio className="mx-auto h-10 w-10 text-[#5d7396] mb-3" />
            <h4 className="text-sm font-bold text-white">Hozircha signallar yo‘q</h4>
            <p className="text-xs text-[#7e95b7] mt-1">
              "Yangi Signal Berish" tugmasini bosib birinchi signalni Telegramga jo‘nating!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {signals.map((sig) => {
              const isBuy = sig.action.includes('BUY');
              const statusColors: Record<string, string> = {
                ACTIVE: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
                TP1_HIT: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
                TP2_HIT: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
                TP3_HIT: 'bg-teal-500/20 text-teal-300 border-teal-500/40',
                SL_HIT: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
                CLOSED: 'bg-white/10 text-white border-white/10',
                CANCELLED: 'bg-white/5 text-[#7e95b7] border-white/10',
              };

              return (
                <div key={sig.id} className="p-5 sm:p-6 hover:bg-white/[0.04] transition">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    
                    {/* Left: Pair, Action, Timing */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <strong className="text-base font-black text-white font-mono tracking-tight">
                          {sig.pair}
                        </strong>
                        <span
                          className={`rounded-lg px-2.5 py-0.5 text-xs font-black uppercase font-mono border ${
                            isBuy
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                              : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                          }`}
                        >
                          {sig.action} ({sig.timeframe})
                        </span>
                        <span className={`rounded-lg px-2.5 py-0.5 text-[11px] font-bold font-mono border ${statusColors[sig.status] || 'bg-white/10 text-white'}`}>
                          {sig.status_display}
                        </span>
                        {sig.pips_result !== 0 && (
                          <span className={`text-xs font-black font-mono ${sig.pips_result > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {sig.pips_result > 0 ? `+${sig.pips_result}` : sig.pips_result} pips
                          </span>
                        )}
                      </div>

                      {/* Prices Grid */}
                      <div className="flex items-center gap-4 text-xs font-mono flex-wrap">
                        <span className="text-[#8fa2c6]">
                          Kirish (Entry): <strong className="text-white">{sig.entry_price}</strong>
                        </span>
                        <span className="text-rose-400">
                          SL: <strong className="text-rose-300">{sig.stop_loss}</strong>
                        </span>
                        <span className="text-emerald-400">
                          TP1: <strong>{sig.take_profit_1}</strong>
                        </span>
                        {sig.take_profit_2 && (
                          <span className="text-emerald-300">
                            TP2: <strong>{sig.take_profit_2}</strong>
                          </span>
                        )}
                        {sig.take_profit_3 && (
                          <span className="text-teal-300">
                            TP3: <strong>{sig.take_profit_3}</strong>
                          </span>
                        )}
                        <span className="text-[#7e95b7]">
                          R:R <strong className="text-white">{sig.risk_reward}</strong>
                        </span>
                      </div>

                      {sig.notes && (
                        <p className="text-xs text-[#a3b8d8] italic bg-[#080d1a] p-2.5 rounded-xl border border-white/10 max-w-2xl font-mono">
                          "{sig.notes}"
                        </p>
                      )}
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      {/* Telegram status */}
                      {sig.is_sent_to_telegram ? (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-cyan-500/15 border border-cyan-500/30 px-3 py-1.5 text-[11px] font-bold text-cyan-300 font-mono">
                          <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
                          <span>Telegramda e'lon qilingan</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => handleSendToTelegram(sig.id)}
                          disabled={actionLoading}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-1.5 text-[11px] font-bold text-white hover:from-cyan-400 hover:to-blue-500 shadow-sm transition cursor-pointer"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Telegramga Yuborish</span>
                        </button>
                      )}

                      {/* Status changer button */}
                      <button
                        onClick={() => {
                          setStatusModalSignal(sig);
                          setNewStatus('TP1_HIT');
                          setPipsInput(35);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#080d1a] px-3 py-1.5 text-[11px] font-bold text-[#d6e3f8] hover:text-white hover:border-cyan-500/40 shadow-inner transition cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                        <span>Natijani Yangilash</span>
                      </button>

                      {/* Delete button */}
                      <button
                        onClick={() => handleDelete(sig.id)}
                        className="rounded-xl p-2 text-[#7e95b7] hover:bg-rose-500/15 hover:text-rose-400 transition cursor-pointer"
                        title="O'chirish"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CREATE SIGNAL MODAL BILAN SILLIQ ANIMATSIYA */}
      <CreateSignalModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={() => {
          setModalOpen(false);
          loadData();
        }}
      />
      {/* UPDATE STATUS MODAL BILAN SILLIQ ANIMATSIYA */}
      <UpdateSignalStatusModal
        signal={statusModalSignal}
        onClose={() => setStatusModalSignal(null)}
        onUpdated={() => {
          setStatusModalSignal(null);
          loadData();
        }}
      />

    </div>
  );
};

// ============================================================================
// SILLIQ ANIMATSIYALI SIGNAL YARATISH MODALI
// ============================================================================
interface CreateSignalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const CreateSignalModal: React.FC<CreateSignalModalProps> = ({ isOpen, onClose, onCreated }) => {
  const { isRendered, triggerClose, backdropClasses, cardClasses } = useModalAnimation({
    isOpen,
    onClose,
  });

  const [form, setForm] = useState({
    pair: 'XAUUSD',
    action: 'BUY' as 'BUY' | 'SELL' | 'BUY_LIMIT' | 'SELL_LIMIT',
    timeframe: 'H1',
    entry_price: '',
    stop_loss: '',
    take_profit_1: '',
    take_profit_2: '',
    take_profit_3: '',
    risk_reward: '1:3',
    analysis_notes: '',
    telegram_channel: '@xorazm_forex_signals',
    post_to_telegram: true,
  });
  const [loading, setLoading] = useState(false);

  if (!isRendered) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/signals/admin/create/', form);
      alert("Savdo signali muvaffaqiyatli yaratildi va Telegramga yuborildi!");
      triggerClose();
      onCreated();
    } catch (err: any) {
      alert(err.response?.data?.error || "Signal yaratishda xatolik");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) triggerClose(); }}
      className={backdropClasses}
    >
      <div className={`${cardClasses} relative w-full max-w-xl rounded-3xl border border-white/10 bg-[#0c1427]/95 backdrop-blur-2xl p-5 sm:p-7 shadow-2xl my-auto max-h-[92vh] overflow-y-auto text-white`}>
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              <Radio className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white font-['Unbounded',sans-serif]">
                Yangi Savdo Signali Yaratish
              </h3>
              <span className="text-[11px] text-[#7e95b7] font-mono">
                Kanal: {form.telegram_channel}
              </span>
            </div>
          </div>
          <button
            onClick={triggerClose}
            className="rounded-lg p-1.5 text-[#8fa2c6] hover:bg-white/10 hover:text-white cursor-pointer transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                Valyuta Juftligi *
              </label>
              <input
                type="text"
                required
                value={form.pair}
                onChange={(e) => setForm({ ...form, pair: e.target.value.toUpperCase() })}
                placeholder="XAUUSD"
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] px-3 py-2 text-xs font-mono font-bold uppercase text-white focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                Buyruq Turi *
              </label>
              <select
                value={form.action}
                onChange={(e) => setForm({ ...form, action: e.target.value as any })}
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] px-3 py-2 text-xs font-bold text-white focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
              >
                <option value="BUY" className="bg-[#080d1a] text-white">🟢 BUY</option>
                <option value="SELL" className="bg-[#080d1a] text-white">🔴 SELL</option>
                <option value="BUY_LIMIT" className="bg-[#080d1a] text-white">BUY LIMIT</option>
                <option value="SELL_LIMIT" className="bg-[#080d1a] text-white">SELL LIMIT</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                Timeframe
              </label>
              <select
                value={form.timeframe}
                onChange={(e) => setForm({ ...form, timeframe: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] px-3 py-2 text-xs font-bold text-white focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
              >
                <option value="M15" className="bg-[#080d1a] text-white">M15</option>
                <option value="M30" className="bg-[#080d1a] text-white">M30</option>
                <option value="H1" className="bg-[#080d1a] text-white">H1 (Asosiy)</option>
                <option value="H4" className="bg-[#080d1a] text-white">H4</option>
                <option value="D1" className="bg-[#080d1a] text-white">D1</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                Kirish Narxi (Entry) *
              </label>
              <input
                type="text"
                required
                value={form.entry_price}
                onChange={(e) => setForm({ ...form, entry_price: e.target.value })}
                placeholder="2650.50"
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] px-3 py-2 text-xs font-mono font-bold text-white focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                Stop Loss (SL) *
              </label>
              <input
                type="text"
                required
                value={form.stop_loss}
                onChange={(e) => setForm({ ...form, stop_loss: e.target.value })}
                placeholder="2640.00"
                className="w-full rounded-xl border border-rose-500/30 bg-[#080d1a] px-3 py-2 text-xs font-mono font-bold text-rose-300 focus:border-rose-400 focus:outline-none focus:ring-1 focus:ring-rose-500/30 shadow-inner"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                Take Profit 1 *
              </label>
              <input
                type="text"
                required
                value={form.take_profit_1}
                onChange={(e) => setForm({ ...form, take_profit_1: e.target.value })}
                placeholder="2660.00"
                className="w-full rounded-xl border border-emerald-500/30 bg-[#080d1a] px-3 py-2 text-xs font-mono font-bold text-emerald-300 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 shadow-inner"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                Take Profit 2
              </label>
              <input
                type="text"
                value={form.take_profit_2}
                onChange={(e) => setForm({ ...form, take_profit_2: e.target.value })}
                placeholder="2675.00"
                className="w-full rounded-xl border border-emerald-500/30 bg-[#080d1a] px-3 py-2 text-xs font-mono font-bold text-emerald-300 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 shadow-inner"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
                Take Profit 3
              </label>
              <input
                type="text"
                value={form.take_profit_3}
                onChange={(e) => setForm({ ...form, take_profit_3: e.target.value })}
                placeholder="2700.00"
                className="w-full rounded-xl border border-emerald-500/30 bg-[#080d1a] px-3 py-2 text-xs font-mono font-bold text-emerald-300 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 shadow-inner"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
              Qisqacha Tahlil / Izoh
            </label>
            <textarea
              rows={2}
              value={form.analysis_notes}
              onChange={(e) => setForm({ ...form, analysis_notes: e.target.value })}
              placeholder="Masalan: Likvidlik olindi, 4H blokdan qaytish kutilmoqda..."
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] p-3 text-xs text-white focus:border-cyan-500 focus:outline-none shadow-inner"
            />
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-[#080d1a] p-3 border border-white/10 shadow-inner">
            <input
              type="checkbox"
              id="tg_post"
              checked={form.post_to_telegram}
              onChange={(e) => setForm({ ...form, post_to_telegram: e.target.checked })}
              className="h-4 w-4 rounded-md accent-cyan-500 cursor-pointer"
            />
            <label htmlFor="tg_post" className="text-xs font-bold text-cyan-300 cursor-pointer font-mono">
              Telegram kanalga darhol e'lon qilish ({form.telegram_channel})
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={triggerClose}
              className="rounded-xl px-4 py-2.5 text-xs font-bold text-[#8fa2c6] hover:text-white hover:bg-white/5 cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/25 transition cursor-pointer transform hover:-translate-y-0.5 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>{loading ? 'Yuborilmoqda...' : "Signalni E'lon Qilish"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ============================================================================
// SILLIQ ANIMATSIYALI SIGNAL STATUSINI YANGILASH MODALI
// ============================================================================
interface UpdateSignalStatusModalProps {
  signal: TradingSignal | null;
  onClose: () => void;
  onUpdated: () => void;
}

const UpdateSignalStatusModal: React.FC<UpdateSignalStatusModalProps> = ({ signal, onClose, onUpdated }) => {
  const { isRendered, triggerClose, backdropClasses, cardClasses } = useModalAnimation({
    isOpen: Boolean(signal),
    onClose,
  });

  const activeSignalRef = React.useRef(signal);
  if (signal) activeSignalRef.current = signal;
  const currentSignal = signal || activeSignalRef.current;

  const [newStatus, setNewStatus] = useState<string>('TP1_HIT');
  const [pipsInput, setPipsInput] = useState<number>(35);
  const [postTgUpdate, setPostTgUpdate] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);

  if (!isRendered || !currentSignal) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post(`/signals/admin/${currentSignal.id}/update-status/`, {
        status: newStatus,
        pips_result: pipsInput,
        post_to_telegram: postTgUpdate,
      });
      alert(`Signal natijasi muvaffaqiyatli saqlandi! (${newStatus})`);
      triggerClose();
      onUpdated();
    } catch (err: any) {
      alert(err.response?.data?.error || "Status yangilashda xatolik");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) triggerClose(); }}
      className={backdropClasses}
    >
      <div className={`${cardClasses} relative w-full max-w-md rounded-3xl border border-white/10 bg-[#0c1427]/95 backdrop-blur-2xl p-5 sm:p-7 shadow-2xl my-auto max-h-[92vh] overflow-y-auto text-white`}>
        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
          <h3 className="text-sm font-black text-white font-['Unbounded',sans-serif]">
            Natijani Yangilash: {currentSignal.pair}
          </h3>
          <button
            onClick={triggerClose}
            className="text-[#8fa2c6] hover:text-white cursor-pointer transition p-1"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
              Yangi Holat
            </label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] px-3 py-2 text-xs font-bold text-white focus:border-cyan-500 focus:outline-none"
            >
              <option value="TP1_HIT" className="bg-[#080d1a] text-white">🎯 TP1 Urildi!</option>
              <option value="TP2_HIT" className="bg-[#080d1a] text-white">🎯🎯 TP2 Urildi!</option>
              <option value="TP3_HIT" className="bg-[#080d1a] text-white">🚀🚀 TP3 Barcha Maqsadlar Urildi!</option>
              <option value="SL_HIT" className="bg-[#080d1a] text-white">🛑 Stop Loss Urildi</option>
              <option value="CLOSED" className="bg-[#080d1a] text-white">💰 Foyda Bilan Yopildi</option>
              <option value="CANCELLED" className="bg-[#080d1a] text-white">⚠️ Bekor Qilindi</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
              Ishlangan / Yo'qotilgan Punktlar (Pips)
            </label>
            <input
              type="number"
              value={pipsInput}
              onChange={(e) => setPipsInput(Number(e.target.value))}
              placeholder="35"
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] px-3 py-2 text-xs font-mono font-bold text-white focus:border-cyan-500 focus:outline-none shadow-inner"
            />
            <span className="text-[10px] text-[#7e95b7] block mt-1 font-mono">
              Masalan: +45 pip yoki -20 pip
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-[#080d1a] p-3 border border-white/10 shadow-inner">
            <input
              type="checkbox"
              id="post_tg"
              checked={postTgUpdate}
              onChange={(e) => setPostTgUpdate(e.target.checked)}
              className="h-4 w-4 rounded-md accent-cyan-500 cursor-pointer"
            />
            <label htmlFor="post_tg" className="text-xs font-bold text-cyan-300 cursor-pointer font-mono">
              Telegram kanalga natijani xabar qilish
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={triggerClose}
              className="rounded-xl px-4 py-2 text-xs font-bold text-[#8fa2c6] hover:text-white hover:bg-white/5 cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-cyan-950/40 hover:from-cyan-400 hover:to-blue-500 transition cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Saqlanmoqda...' : "Saqlash va E'lon qilish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
