import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { InvestmentPool } from '../types';
import { useModalAnimation } from '../hooks/useModalAnimation';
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
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h2 className="text-2xl font-black text-white font-['Unbounded',sans-serif]">
            Treyderlar & Poollar Nazorat Markazi
          </h2>
          <span className="text-xs font-semibold text-[#7e95b7] font-mono">
            Imtihondan o‘tgan treyderlarni tasdiqlash, komissiya/limit sozlash, muzlatish va favqulodda likvidatsiya
          </span>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#080d1a] px-4 py-2 text-xs font-bold text-cyan-300 font-mono shadow-inner">
          Jami Poollar: {pools.length} ta
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-[#7e95b7] font-mono">Yuklanmoqda...</div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {pools.map((pool) => (
            <div key={pool.id} className="rounded-3xl border border-white/10 bg-[#0c1427]/85 backdrop-blur-xl p-6 shadow-2xl space-y-5">
              {/* Top Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`rounded-lg px-2 py-0.5 text-[10px] font-black uppercase ${
                      pool.pool_type === 'MASTER'
                        ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                        : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                    }`}>
                      {pool.pool_type}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                      pool.status === 'ACTIVE'
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : pool.status === 'PENDING_APPROVAL'
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 animate-pulse'
                        : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                    }`}>
                      {pool.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-white font-['Unbounded',sans-serif]">{pool.name}</h3>
                  <p className="text-xs text-[#8fa2c6]">
                    Treyder: <strong className="text-white">{pool.trader_name}</strong> {pool.trader_phone && `(${pool.trader_phone})`}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-[#7e95b7] uppercase font-bold block font-mono">NAV / HWM</span>
                  <strong className="text-base font-black text-emerald-400 font-mono">
                    ${pool.current_nav} / ${pool.nav_high_water_mark}
                  </strong>
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-2xl border border-white/10 bg-[#080d1a] p-3.5 text-xs shadow-inner">
                <div>
                  <span className="text-[10px] text-[#7e95b7] block font-mono">Kapital (AUM)</span>
                  <strong className="text-white font-mono">${Number(pool.total_equity_usd).toLocaleString()}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-[#7e95b7] block font-mono">Investorlar</span>
                  <strong className="text-cyan-400 font-mono flex items-center gap-1">
                    <Users className="h-3 w-3" /> {pool.total_investors_count}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-[#7e95b7] block font-mono">Komissiya</span>
                  <strong className="text-amber-400 font-mono">
                    {Number(pool.xf_fee_percent)}%/{Number(pool.trader_fee_percent)}%
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-[#7e95b7] block font-mono">XF Daromadi</span>
                  <strong className="text-emerald-400 font-mono">+${pool.total_xf_earned_usd}</strong>
                </div>
              </div>

              {/* Controls */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                {pool.status === 'PENDING_APPROVAL' && (
                  <button
                    onClick={() => handleAction(pool.id, 'approve')}
                    className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-emerald-950/40 hover:from-emerald-500 hover:to-teal-500 transition cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Tasdiqlash (Active)</span>
                  </button>
                )}

                {pool.status === 'ACTIVE' && pool.collection_status !== 'TRADING' && (
                  <button
                    onClick={() => handleAction(pool.id, 'start_trading')}
                    className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/25 transition cursor-pointer shadow-inner"
                    title="Mablag‘larni qulflash va savdo sessiyasini boshlash"
                  >
                    <span>⚡ Savdoni Boshlash (Qulflash)</span>
                  </button>
                )}

                {pool.status === 'ACTIVE' && pool.collection_status === 'TRADING' && (
                  <button
                    onClick={() => handleAction(pool.id, 'open_collection')}
                    className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer shadow-inner"
                    title="Yangi yig‘imni ochish va mablag‘ ajratishga ruxsat berish"
                  >
                    <span>🔓 Yig‘imni Ochish</span>
                  </button>
                )}

                {pool.status === 'ACTIVE' && pool.id !== 1 && (
                  <button
                    onClick={() => handleAction(pool.id, 'freeze')}
                    className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/25 transition cursor-pointer shadow-inner"
                  >
                    <Snowflake className="h-3.5 w-3.5" />
                    <span>Muzlatish</span>
                  </button>
                )}

                {(pool.status === 'FROZEN' || pool.status === 'SUSPENDED') && (
                  <button
                    onClick={() => handleAction(pool.id, 'unfreeze')}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer shadow-inner"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Faollashtirish</span>
                  </button>
                )}

                <button
                  onClick={() => openSettings(pool)}
                  className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#080d1a] px-3 py-2 text-xs font-bold text-[#d6e3f8] hover:text-white hover:border-cyan-500/40 transition cursor-pointer shadow-inner"
                >
                  <Settings className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Limit & Komissiya</span>
                </button>

                {pool.id !== 1 && Number(pool.total_units) <= 0 && (
                  <button
                    onClick={() => {
                      if (window.confirm(`'${pool.name}' bo‘sh poolni butunlay o‘chirib tashlaysizmi?`)) {
                        handleAction(pool.id, 'delete');
                      }
                    }}
                    className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-[#8fa2c6] hover:text-rose-300 hover:border-rose-500/30 transition cursor-pointer shadow-inner"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>O‘chirish</span>
                  </button>
                )}

                {pool.id !== 1 && pool.status !== 'SUSPENDED' && (
                  <button
                    onClick={() => handleLiquidate(pool)}
                    className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/25 transition cursor-pointer ml-auto shadow-inner"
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

      {/* SILLIQ ANIMATSIYALI SOZLAMALAR MODALI */}
      <EditPoolSettingsModal
        pool={editingPool}
        onClose={() => setEditingPool(null)}
        onSaved={() => {
          setEditingPool(null);
          fetchPools();
        }}
      />
    </div>
  );
};

// ============================================================================
// SILLIQ ANIMATSIYALI POOL SOZLAMALARI MODALI
// ============================================================================
interface EditPoolSettingsModalProps {
  pool: InvestmentPool | null;
  onClose: () => void;
  onSaved: () => void;
}

const EditPoolSettingsModal: React.FC<EditPoolSettingsModalProps> = ({ pool, onClose, onSaved }) => {
  const { isRendered, triggerClose, backdropClasses, cardClasses } = useModalAnimation({
    isOpen: Boolean(pool),
    onClose,
  });

  const activePoolRef = React.useRef(pool);
  if (pool) activePoolRef.current = pool;
  const currentPool = pool || activePoolRef.current;

  const [poolName, setPoolName] = useState('');
  const [xfFee, setXfFee] = useState('25.00');
  const [traderFee, setTraderFee] = useState('25.00');
  const [minInv, setMinInv] = useState('10.00');
  const [maxCap, setMaxCap] = useState('100000.00');
  const [maxPoolCapacity, setMaxPoolCapacity] = useState('5000.00');
  const [accepting, setAccepting] = useState(true);
  const [tradingEnabled, setTradingEnabled] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (pool) {
      setPoolName(pool.name);
      setXfFee(pool.xf_fee_percent);
      setTraderFee(pool.trader_fee_percent);
      setMinInv(pool.min_investment_usd);
      setMaxCap(pool.max_equity_cap_usd);
      setMaxPoolCapacity(pool.max_pool_capacity_usd || '5000.00');
      setAccepting(pool.is_accepting_investments);
      setTradingEnabled(pool.is_trading_enabled);
    }
  }, [pool]);

  if (!isRendered || !currentPool) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post(`/invest/admin/pools/${currentPool.id}/control/`, {
        action: 'update_settings',
        name: poolName,
        xf_fee_percent: xfFee,
        trader_fee_percent: traderFee,
        min_investment_usd: minInv,
        max_equity_cap_usd: maxCap,
        max_pool_capacity_usd: maxPoolCapacity,
        is_accepting_investments: accepting,
        is_trading_enabled: tradingEnabled,
      });
      alert("Pool sozlamalari muvaffaqiyatli saqlandi!");
      triggerClose();
      onSaved();
    } catch (err: any) {
      alert(err.response?.data?.error || "Xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) triggerClose(); }}
      className={backdropClasses}
    >
      <div className={`${cardClasses} relative w-full max-w-md rounded-3xl border border-white/10 bg-[#0c1427]/95 backdrop-blur-2xl p-5 sm:p-7 shadow-2xl space-y-4 my-auto max-h-[92vh] overflow-y-auto text-white`}>
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-base sm:text-lg font-black text-white font-['Unbounded',sans-serif]">Pool Nazorat Sozlamalari</h3>
          <button onClick={triggerClose} className="text-[#8fa2c6] hover:text-white cursor-pointer transition p-1">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-[#a3b8d8] uppercase mb-1 font-mono">Pool Nomi:</label>
            <input
              type="text"
              value={poolName}
              onChange={(e) => setPoolName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-2.5 px-3 text-white font-bold focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#a3b8d8] uppercase mb-1 font-mono">XF Komissiya (%):</label>
              <input
                type="number"
                step="0.01"
                value={xfFee}
                onChange={(e) => setXfFee(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-2.5 px-3 text-white font-mono focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
              />
            </div>
            <div>
              <label className="block font-bold text-[#a3b8d8] uppercase mb-1 font-mono">Treyder Komissiya (%):</label>
              <input
                type="number"
                step="0.01"
                value={traderFee}
                onChange={(e) => setTraderFee(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-2.5 px-3 text-white font-mono focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#a3b8d8] uppercase mb-1 font-mono">Min Sarmoya ($):</label>
              <input
                type="number"
                step="1"
                value={minInv}
                onChange={(e) => setMinInv(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-2.5 px-3 text-white font-mono focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
              />
            </div>
            <div>
              <label className="block font-bold text-[#a3b8d8] uppercase mb-1 font-mono">Max Kapital Limiti ($):</label>
              <input
                type="number"
                step="100"
                value={maxCap}
                onChange={(e) => setMaxCap(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-2.5 px-3 text-white font-mono focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#a3b8d8] uppercase mb-1 font-mono">Superuser Jalb Qilish Limiti ($):</label>
            <input
              type="number"
              step="100"
              value={maxPoolCapacity}
              onChange={(e) => setMaxPoolCapacity(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-2.5 px-3 text-white font-mono focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
              placeholder="Yangi treyder uchun limit, masalan 5000"
            />
            <span className="text-[10px] text-[#7e95b7] font-mono">Yangi o‘tgan treyderlar uchun maksimal investor mablag‘i chegarasi.</span>
          </div>

          <div className="space-y-2 pt-2">
            <label className="flex items-center gap-2 text-[#d6e3f8] font-bold cursor-pointer">
              <input type="checkbox" checked={accepting} onChange={(e) => setAccepting(e.target.checked)} className="rounded accent-cyan-500" />
              <span>Yangi investitsiyalar qabul qilishga ruxsat</span>
            </label>
            <label className="flex items-center gap-2 text-[#d6e3f8] font-bold cursor-pointer">
              <input type="checkbox" checked={tradingEnabled} onChange={(e) => setTradingEnabled(e.target.checked)} className="rounded accent-cyan-500" />
              <span>Savdo sessiyalari kiritishga ruxsat</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-cyan-500/25 hover:from-cyan-400 hover:to-blue-500 transition mt-2 cursor-pointer transform hover:-translate-y-0.5 disabled:opacity-50"
          >
            {loading ? "Saqlanmoqda..." : "Sozlamalarni Saqlash"}
          </button>
        </form>
      </div>
    </div>
  );
};
