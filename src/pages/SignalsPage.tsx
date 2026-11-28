import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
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
  Info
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

      const res = await api.post('/signals/', payload);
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
          className={`fixed top-20 right-6 z-50 flex items-center gap-2 rounded-2xl p-4 shadow-xl text-xs font-bold text-white transition animate-fade-in ${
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 border border-sky-200 shadow-2xs">
              <Radio className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Signallar Boshqaruvi & Telegram Integratsiyasi
              </h1>
              <p className="text-xs text-slate-500">
                Admin paneldan bitta bosishda Telegram kanalga signal va tahlil uzatish
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Yangilash</span>
          </button>

          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 px-4 py-2.5 text-xs font-black text-white hover:from-sky-500 hover:to-blue-600 shadow-md shadow-sky-600/20 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Yangi Signal Berish</span>
          </button>
        </div>
      </div>

      {/* Stats Metric Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
              Jami Signallar:
            </span>
            <div className="text-2xl font-black font-mono text-slate-900">
              {stats.total_signals} ta
            </div>
            <span className="text-[10px] text-slate-500 mt-1 block">Tizimda e'lon qilingan</span>
          </div>

          <div className="rounded-2xl border border-sky-200 bg-sky-50/40 p-4 shadow-2xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-sky-800">
                Faol Signallar:
              </span>
              <span className="flex h-2 w-2 rounded-full bg-sky-500 animate-ping" />
            </div>
            <div className="text-2xl font-black font-mono text-sky-700">
              {stats.active_signals} ta
            </div>
            <span className="text-[10px] text-sky-600 mt-1 block font-medium">Bozorda ochiq</span>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-2xs">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 block mb-1">
              Yutuq Ko‘rsatkichi (Winrate):
            </span>
            <div className="text-2xl font-black font-mono text-emerald-700">
              {stats.win_rate}%
            </div>
            <span className="text-[10px] text-emerald-600 mt-1 block font-medium">
              {stats.wins} yutuq / {stats.losses} zarar
            </span>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 shadow-2xs">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 block mb-1">
              Jami Natija:
            </span>
            <div className="text-2xl font-black font-mono text-amber-800">
              {stats.total_pips > 0 ? `+${stats.total_pips}` : stats.total_pips} Pips
            </div>
            <span className="text-[10px] text-amber-700 mt-1 block font-medium">
              Ishlangan sof punktlar
            </span>
          </div>
        </div>
      )}

      {/* Signals List / Table */}
      <div className="rounded-3xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50/70 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-slate-700">
              Barcha Berilgan Signallar Ro‘yxati
            </span>
            <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-black text-slate-700">
              {signals.length}
            </span>
          </div>
          <span className="text-[11px] font-medium text-slate-500">
            Telegram kanal: <strong className="text-sky-700">@xorazmforex</strong>
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs font-bold text-slate-400">
            Signallar yuklanmoqda...
          </div>
        ) : signals.length === 0 ? (
          <div className="p-12 text-center">
            <Radio className="mx-auto h-10 w-10 text-slate-300 mb-3" />
            <h4 className="text-sm font-bold text-slate-800">Hozircha signallar yo‘q</h4>
            <p className="text-xs text-slate-500 mt-1">
              "Yangi Signal Berish" tugmasini bosib birinchi signalni Telegramga jo‘nating!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {signals.map((sig) => {
              const isBuy = sig.action.includes('BUY');
              const statusColors: Record<string, string> = {
                ACTIVE: 'bg-sky-50 text-sky-800 border-sky-200',
                TP1_HIT: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                TP2_HIT: 'bg-emerald-100 text-emerald-900 border-emerald-300',
                TP3_HIT: 'bg-teal-100 text-teal-900 border-teal-300',
                SL_HIT: 'bg-rose-50 text-rose-800 border-rose-200',
                CLOSED: 'bg-slate-100 text-slate-800 border-slate-200',
                CANCELLED: 'bg-slate-100 text-slate-500 border-slate-200',
              };

              return (
                <div key={sig.id} className="p-5 sm:p-6 hover:bg-slate-50/80 transition">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    
                    {/* Left: Pair, Action, Timing */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <strong className="text-base font-black text-slate-900 font-mono tracking-tight">
                          {sig.pair}
                        </strong>
                        <span
                          className={`rounded-lg px-2.5 py-0.5 text-xs font-black uppercase font-mono border ${
                            isBuy
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {sig.action} ({sig.timeframe})
                        </span>
                        <span className={`rounded-lg px-2.5 py-0.5 text-[11px] font-black border ${statusColors[sig.status] || 'bg-slate-100'}`}>
                          {sig.status_display}
                        </span>
                        {sig.pips_result !== 0 && (
                          <span className={`text-xs font-black font-mono ${sig.pips_result > 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {sig.pips_result > 0 ? `+${sig.pips_result}` : sig.pips_result} pips
                          </span>
                        )}
                      </div>

                      {/* Prices Grid */}
                      <div className="flex items-center gap-4 text-xs font-mono flex-wrap">
                        <span className="text-slate-600">
                          Kirish (Entry): <strong className="text-slate-900">{sig.entry_price}</strong>
                        </span>
                        <span className="text-rose-600">
                          SL: <strong className="text-rose-800">{sig.stop_loss}</strong>
                        </span>
                        <span className="text-emerald-700">
                          TP1: <strong>{sig.take_profit_1}</strong>
                        </span>
                        {sig.take_profit_2 && (
                          <span className="text-emerald-800">
                            TP2: <strong>{sig.take_profit_2}</strong>
                          </span>
                        )}
                        {sig.take_profit_3 && (
                          <span className="text-teal-800">
                            TP3: <strong>{sig.take_profit_3}</strong>
                          </span>
                        )}
                        <span className="text-slate-500">
                          R:R <strong>{sig.risk_reward}</strong>
                        </span>
                      </div>

                      {sig.notes && (
                        <p className="text-xs text-slate-600 italic bg-slate-50 p-2.5 rounded-xl border border-slate-200/60 max-w-2xl">
                          "{sig.notes}"
                        </p>
                      )}
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      {/* Telegram status */}
                      {sig.is_sent_to_telegram ? (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-sky-50 border border-sky-200 px-3 py-1.5 text-[11px] font-bold text-sky-700">
                          <CheckCircle2 className="h-3.5 w-3.5 text-sky-600" />
                          <span>Telegramda e'lon qilingan</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => handleSendToTelegram(sig.id)}
                          disabled={actionLoading}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 text-[11px] font-black text-white hover:bg-sky-500 shadow-2xs transition cursor-pointer"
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
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-800 hover:bg-slate-50 shadow-2xs transition cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                        <span>Natijani Yangilash</span>
                      </button>

                      {/* Delete button */}
                      <button
                        onClick={() => handleDelete(sig.id)}
                        className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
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

      {/* CREATE SIGNAL MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-fade-in">
          <div className="relative w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <Radio className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    Yangi Savdo Signali Yaratish
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    Kanal: {form.telegram_channel}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSignal} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Valyuta Juftligi *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.pair}
                    onChange={(e) => setForm({ ...form, pair: e.target.value.toUpperCase() })}
                    placeholder="XAUUSD"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono font-bold uppercase text-slate-900 focus:border-sky-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Buyruq Turi *
                  </label>
                  <select
                    value={form.action}
                    onChange={(e) => setForm({ ...form, action: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-sky-500 focus:outline-hidden"
                  >
                    <option value="BUY">🟢 BUY</option>
                    <option value="SELL">🔴 SELL</option>
                    <option value="BUY_LIMIT">BUY LIMIT</option>
                    <option value="SELL_LIMIT">SELL LIMIT</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Taymfreym
                  </label>
                  <select
                    value={form.timeframe}
                    onChange={(e) => setForm({ ...form, timeframe: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-sky-500 focus:outline-hidden"
                  >
                    <option value="M15">M15</option>
                    <option value="H1">H1</option>
                    <option value="H4">H4</option>
                    <option value="D1">D1</option>
                  </select>
                </div>
              </div>

              {/* Prices: Entry, SL, TP1 */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Kirish (Entry) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={form.entry_price}
                    onChange={(e) => setForm({ ...form, entry_price: e.target.value })}
                    placeholder="2715.50"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono font-bold text-slate-900 focus:border-sky-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-rose-600 mb-1">
                    Stop Loss (SL) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={form.stop_loss}
                    onChange={(e) => setForm({ ...form, stop_loss: e.target.value })}
                    placeholder="2708.00"
                    className="w-full rounded-xl border border-rose-200 px-3 py-2 text-xs font-mono font-bold text-rose-800 focus:border-rose-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-emerald-700 mb-1">
                    Take Profit 1 *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={form.take_profit_1}
                    onChange={(e) => setForm({ ...form, take_profit_1: e.target.value })}
                    placeholder="2728.00"
                    className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-xs font-mono font-bold text-emerald-800 focus:border-emerald-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* TP2, TP3, Risk/Reward */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Take Profit 2
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={form.take_profit_2}
                    onChange={(e) => setForm({ ...form, take_profit_2: e.target.value })}
                    placeholder="2738.00"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900 focus:border-sky-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Take Profit 3
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={form.take_profit_3}
                    onChange={(e) => setForm({ ...form, take_profit_3: e.target.value })}
                    placeholder="2750.00"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900 focus:border-sky-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Risk / Reward
                  </label>
                  <input
                    type="text"
                    value={form.risk_reward}
                    onChange={(e) => setForm({ ...form, risk_reward: e.target.value })}
                    placeholder="1:2.5"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900 focus:border-sky-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Tahlil izohi */}
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Tahlil Izohi va Tavsiya
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Masalan: Likvidlik olindi, H1 dagi Fair Value Gap sinovidan so'ng kirildi..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900 focus:border-sky-500 focus:outline-hidden"
                />
              </div>

              {/* Auto send to TG checkbox */}
              <div className="flex items-center gap-2 rounded-xl bg-sky-50 p-3 border border-sky-200">
                <input
                  type="checkbox"
                  id="auto_send"
                  checked={form.auto_send_telegram}
                  onChange={(e) => setForm({ ...form, auto_send_telegram: e.target.checked })}
                  className="h-4 w-4 rounded-md border-sky-300 text-sky-600 focus:ring-sky-500 cursor-pointer"
                />
                <label htmlFor="auto_send" className="text-xs font-bold text-sky-900 cursor-pointer">
                  Kanalga darhol yuborish ({form.telegram_channel})
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 px-5 py-2.5 text-xs font-black text-white hover:from-sky-500 hover:to-blue-600 shadow-md shadow-sky-600/20 transition cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>{actionLoading ? 'Yuborilmoqda...' : 'Signalni E\'lon Qilish'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* UPDATE STATUS MODAL */}
      {statusModalSignal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-sm font-black text-slate-900">
                Natijani Yangilash: {statusModalSignal.pair}
              </h3>
              <button
                onClick={() => setStatusModalSignal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Yangi Holat
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:outline-hidden"
                >
                  <option value="TP1_HIT">🎯 TP1 Urildi!</option>
                  <option value="TP2_HIT">🎯🎯 TP2 Urildi!</option>
                  <option value="TP3_HIT">🚀🚀 TP3 Barcha Maqsadlar Urildi!</option>
                  <option value="SL_HIT">🛑 Stop Loss Urildi</option>
                  <option value="CLOSED">💰 Foyda Bilan Yopildi</option>
                  <option value="CANCELLED">⚠️ Bekor Qilindi</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Ishlangan / Yo'qotilgan Punktlar (Pips)
                </label>
                <input
                  type="number"
                  value={pipsInput}
                  onChange={(e) => setPipsInput(Number(e.target.value))}
                  placeholder="35"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono font-bold text-slate-900 focus:outline-hidden"
                />
                <span className="text-[10px] text-slate-500 block mt-1">
                  Masalan: +45 pip yoki -20 pip
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 border border-slate-200">
                <input
                  type="checkbox"
                  id="post_tg"
                  checked={postTgUpdate}
                  onChange={(e) => setPostTgUpdate(e.target.checked)}
                  className="h-4 w-4 rounded-md text-sky-600 cursor-pointer"
                />
                <label htmlFor="post_tg" className="text-xs font-bold text-slate-700 cursor-pointer">
                  Telegram kanalga natijani xabar qilish
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStatusModalSignal(null)}
                  className="rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-black text-white hover:bg-slate-800"
                >
                  {actionLoading ? 'Saqlanmoqda...' : 'Saqlash va E\'lon qilish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
