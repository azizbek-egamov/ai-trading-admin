import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { InvestmentPool } from '../types';
import {
  Snowflake,
  Settings,
  AlertTriangle,
  CheckCircle2,
  Users,
  Play,
  X
} from 'lucide-react';

export const TradersControlPage: React.FC = () => {
  const [pools, setPools] = useState<InvestmentPool[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPool, setEditingPool] = useState<InvestmentPool | null>(null);

  // Settings modal state
  const [poolName, setPoolName] = useState('');
  const [xfFee, setXfFee] = useState('25.00');
  const [traderFee, setTraderFee] = useState('25.00');
  const [minInv, setMinInv] = useState('10.00');
  const [maxCap, setMaxCap] = useState('100000.00');
  const [maxPoolCapacity, setMaxPoolCapacity] = useState('5000.00');
  const [accepting, setAccepting] = useState(true);
  const [tradingEnabled, setTradingEnabled] = useState(true);

  const fetchPools = async () => {
    try {
      const res = await api.get('/invest/admin/pools/');
      setPools(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPools();
  }, []);

  const handleAction = async (poolId: number, action: string, extra: Record<string, any> = {}) => {
    try {
      await api.post(`/invest/admin/pools/${poolId}/control/`, { action, ...extra });
      fetchPools();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Amalni bajarishda xatolik yuz berdi');
    }
  };

  const handleLiquidate = async (pool: InvestmentPool) => {
    const reason = window.prompt(
      `DIQQAT! '${pool.name}' pool'ini yopib, barcha investorlarning ($${pool.total_equity_usd}) mablag'ini ularning shaxsiy hamyoniga qaytarasizmi?\nSababini kiriting:`,
      'Katta Admin qarori bilan pool yopildi'
    );
    if (!reason) return;
    try {
      const res = await api.post(`/invest/admin/pools/${pool.id}/control/`, { action: 'liquidate', reason });
      alert(`Pool yopildi! ${res.data.refunded_investors} ta investorga jami $${res.data.total_refunded_usd} hamyonlariga qaytarildi.`);
      fetchPools();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Xatolik yuz berdi');
    }
  };

  const openSettings = (pool: InvestmentPool) => {
    setEditingPool(pool);
    setPoolName(pool.name);
    setXfFee(pool.xf_fee_percent);
    setTraderFee(pool.trader_fee_percent);
    setMinInv(pool.min_investment_usd);
    setMaxCap(pool.max_equity_cap_usd);
    setMaxPoolCapacity(pool.max_pool_capacity_usd || '5000.00');
    setAccepting(pool.is_accepting_investments);
    setTradingEnabled(pool.is_trading_enabled);
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPool) return;
    await handleAction(editingPool.id, 'update_settings', {
      name: poolName,
      xf_fee_percent: xfFee,
      trader_fee_percent: traderFee,
      min_investment_usd: minInv,
      max_equity_cap_usd: maxCap,
      max_pool_capacity_usd: maxPoolCapacity,
      is_accepting_investments: accepting,
      is_trading_enabled: tradingEnabled,
    });
    setEditingPool(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-2xl font-black text-slate-900">
            Treyderlar & Poollar Nazorat Markazi
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            Imtihondan o‘tgan treyderlarni tasdiqlash, komissiya/limit sozlash, muzlatish va favqulodda likvidatsiya
          </span>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-amber-800 font-mono shadow-xs">
          Jami Poollar: {pools.length} ta
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-400">Yuklanmoqda...</div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {pools.map((pool) => (
            <div key={pool.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
              {/* Top Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`rounded-lg px-2 py-0.5 text-[10px] font-black uppercase ${
                      pool.pool_type === 'MASTER'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                    }`}>
                      {pool.pool_type}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                      pool.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : pool.status === 'PENDING_APPROVAL'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200 animate-pulse'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}>
                      {pool.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-slate-900">{pool.name}</h3>
                  <p className="text-xs text-slate-600">
                    Treyder: <strong className="text-slate-900">{pool.trader_name}</strong> {pool.trader_phone && `(${pool.trader_phone})`}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">NAV / HWM</span>
                  <strong className="text-base font-black text-emerald-700 font-mono">
                    ${pool.current_nav} / ${pool.nav_high_water_mark}
                  </strong>
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 block">Kapital (AUM)</span>
                  <strong className="text-slate-900 font-mono">${Number(pool.total_equity_usd).toLocaleString()}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Investorlar</span>
                  <strong className="text-blue-700 font-mono flex items-center gap-1">
                    <Users className="h-3 w-3" /> {pool.total_investors_count}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Komissiya</span>
                  <strong className="text-amber-800 font-mono">
                    {Number(pool.xf_fee_percent)}%/{Number(pool.trader_fee_percent)}%
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">XF Daromadi</span>
                  <strong className="text-emerald-700 font-mono">+${pool.total_xf_earned_usd}</strong>
                </div>
              </div>

              {/* Controls */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                {pool.status === 'PENDING_APPROVAL' && (
                  <button
                    onClick={() => handleAction(pool.id, 'approve')}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-black text-white hover:bg-emerald-500 transition cursor-pointer shadow-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Tasdiqlash (Active)</span>
                  </button>
                )}

                {pool.status === 'ACTIVE' && pool.collection_status !== 'TRADING' && (
                  <button
                    onClick={() => handleAction(pool.id, 'start_trading')}
                    className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 transition cursor-pointer shadow-2xs"
                    title="Mablag‘larni qulflash va savdo sessiyasini boshlash"
                  >
                    <span>⚡ Savdoni Boshlash (Qulflash)</span>
                  </button>
                )}

                {pool.status === 'ACTIVE' && pool.collection_status === 'TRADING' && (
                  <button
                    onClick={() => handleAction(pool.id, 'open_collection')}
                    className="flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition cursor-pointer shadow-2xs"
                    title="Yangi yig‘imni ochish va mablag‘ ajratishga ruxsat berish"
                  >
                    <span>🔓 Yig‘imni Ochish</span>
                  </button>
                )}

                {pool.status === 'ACTIVE' && pool.id !== 1 && (
                  <button
                    onClick={() => handleAction(pool.id, 'freeze')}
                    className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 transition cursor-pointer shadow-2xs"
                  >
                    <Snowflake className="h-3.5 w-3.5" />
                    <span>Muzlatish</span>
                  </button>
                )}

                {(pool.status === 'FROZEN' || pool.status === 'SUSPENDED') && (
                  <button
                    onClick={() => handleAction(pool.id, 'unfreeze')}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition cursor-pointer shadow-2xs"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Faollashtirish</span>
                  </button>
                )}

                <button
                  onClick={() => openSettings(pool)}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer shadow-2xs"
                >
                  <Settings className="h-3.5 w-3.5 text-amber-600" />
                  <span>Limit & Komissiya</span>
                </button>

                {pool.id !== 1 && pool.status !== 'SUSPENDED' && (
                  <button
                    onClick={() => handleLiquidate(pool)}
                    className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer ml-auto shadow-2xs"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Yopish & Qaytarish</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Settings Modal */}
      {editingPool && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setEditingPool(null); }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-black text-slate-900">Pool Nazorat Sozlamalari</h3>
              <button onClick={() => setEditingPool(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={saveSettings} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Pool Nomi:</label>
                <input
                  type="text"
                  value={poolName}
                  onChange={(e) => setPoolName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 px-3 text-slate-900 font-bold focus:border-amber-500 focus:outline-none shadow-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">XF Komissiya (%):</label>
                  <input
                    type="number"
                    step="0.01"
                    value={xfFee}
                    onChange={(e) => setXfFee(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 px-3 text-slate-900 font-mono focus:border-amber-500 focus:outline-none shadow-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Treyder Komissiya (%):</label>
                  <input
                    type="number"
                    step="0.01"
                    value={traderFee}
                    onChange={(e) => setTraderFee(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 px-3 text-slate-900 font-mono focus:border-amber-500 focus:outline-none shadow-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Min Sarmoya ($):</label>
                  <input
                    type="number"
                    step="1"
                    value={minInv}
                    onChange={(e) => setMinInv(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 px-3 text-slate-900 font-mono focus:border-amber-500 focus:outline-none shadow-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Max Kapital Limiti ($):</label>
                  <input
                    type="number"
                    step="100"
                    value={maxCap}
                    onChange={(e) => setMaxCap(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 px-3 text-slate-900 font-mono focus:border-amber-500 focus:outline-none shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Superuser Jalb Qilish Limiti ($):</label>
                <input
                  type="number"
                  step="100"
                  value={maxPoolCapacity}
                  onChange={(e) => setMaxPoolCapacity(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 px-3 text-slate-900 font-mono focus:border-amber-500 focus:outline-none shadow-xs"
                  placeholder="Yangi treyder uchun limit, masalan 5000"
                />
                <span className="text-[10px] text-slate-500">Yangi o‘tgan treyderlar uchun maksimal investor mablag‘i chegarasi.</span>
              </div>

              <div className="space-y-2 pt-2">
                <label className="flex items-center gap-2 text-slate-700 font-bold cursor-pointer">
                  <input type="checkbox" checked={accepting} onChange={(e) => setAccepting(e.target.checked)} />
                  <span>Yangi investitsiyalar qabul qilishga ruxsat</span>
                </label>
                <label className="flex items-center gap-2 text-slate-700 font-bold cursor-pointer">
                  <input type="checkbox" checked={tradingEnabled} onChange={(e) => setTradingEnabled(e.target.checked)} />
                  <span>Savdo sessiyalari kiritishga ruxsat</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 py-3 text-xs font-black text-slate-950 hover:from-amber-400 hover:to-amber-500 transition mt-2 cursor-pointer shadow-sm"
              >
                Sozlamalarni Saqlash
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
