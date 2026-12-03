import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { InvestmentPool, TradeSession } from '../types';
import {
  TrendingUp,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  Activity,
  ArrowRight,
  RefreshCw
} from 'lucide-react';

export const TradingDeskPage: React.FC = () => {
  const [pools, setPools] = useState<InvestmentPool[]>([]);
  const [selectedPoolId, setSelectedPoolId] = useState<number>(1);
  const [pool, setPool] = useState<InvestmentPool | null>(null);
  const [sessions, setSessions] = useState<TradeSession[]>([]);
  const [grossProfit, setGrossProfit] = useState<string>('50.00');
  const [traderType, setTraderType] = useState<'XF' | 'EXTERNAL'>('XF');
  const [notes, setNotes] = useState('');
  const [dealTicket, setDealTicket] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // MT5 Info
  const [mt5Info, setMt5Info] = useState<any>(null);

  const loadData = async (poolIdOverride?: number) => {
    const pid = poolIdOverride ?? selectedPoolId;
    try {
      const [poolsRes, sessRes, mt5Res] = await Promise.all([
        api.get('/invest/admin/pools/'),
        api.get('/invest/sessions/'),
        api.get('/invest/admin/mt5/info/'),
      ]);
      const allPools: InvestmentPool[] = (poolsRes.data || []).filter((p: InvestmentPool) => p.status === 'ACTIVE');
      setPools(allPools);
      const activeP = allPools.find((p) => p.id === pid) || allPools[0] || null;
      if (activeP && activeP.id !== pid) {
        setSelectedPoolId(activeP.id);
      }
      setPool(activeP);
      if (activeP) {
        setTraderType(activeP.pool_type === 'TRADER' ? 'EXTERNAL' : 'XF');
      }
      setSessions(sessRes.data);
      setMt5Info(mt5Res.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedPoolId]);

  // Simulyatsiya hisob-kitoblari
  const grossVal = parseFloat(grossProfit) || 0;
  const currentNav = pool ? parseFloat(pool.current_nav) : 1.0;
  const hwm = pool ? parseFloat(pool.nav_high_water_mark) : 1.0;
  const totalUnits = pool ? parseFloat(pool.total_units) : 1.0;
  const totalEquity = pool ? parseFloat(pool.total_equity_usd) : 0;

  let simXFShare = 0;
  let simInvestorsShare = 0;
  let simNewNav = currentNav;
  let isUnderHWM = false;

  if (grossVal <= 0) {
    simXFShare = 0;
    simInvestorsShare = grossVal;
    simNewNav = totalUnits > 0 ? (totalEquity + grossVal) / totalUnits : currentNav;
  } else {
    const projectedEquity = totalEquity + grossVal;
    const projectedNav = totalUnits > 0 ? projectedEquity / totalUnits : currentNav;

    if (projectedNav <= hwm) {
      isUnderHWM = true;
      simXFShare = 0;
      simInvestorsShare = grossVal;
      simNewNav = projectedNav;
    } else {
      const recoveryNavGain = Math.max(0, hwm - currentNav);
      const recoveryAmount = recoveryNavGain * totalUnits;
      const netNewProfit = Math.max(0, grossVal - recoveryAmount);
      const xfPct = pool ? parseFloat(pool.xf_fee_percent) / 100 : (traderType === 'XF' ? 0.5 : 0.25);
      const trPct = pool ? parseFloat(pool.trader_fee_percent) / 100 : (traderType === 'XF' ? 0 : 0.25);
      simXFShare = netNewProfit * xfPct;
      simInvestorsShare = grossVal - (simXFShare + netNewProfit * trPct);
      simNewNav = totalUnits > 0 ? (totalEquity + simInvestorsShare) / totalUnits : currentNav;
    }
  }

  const handleExecuteSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await api.post('/invest/admin/execute-session/', {
        pool_id: selectedPoolId,
        gross_profit_usd: grossProfit,
        trader_type: traderType,
        notes: notes || undefined,
        deal_ticket: dealTicket.trim() || undefined,
      });

      const dists = Array.isArray(res.data.distributions) ? res.data.distributions : [];
      const distText = dists.length > 0
        ? ` (${dists.length} ta investorga taqsimlandi: ` + dists.map((d: any) => `${d.investor_name}: +$${d.net_share_usd}`).join(', ') + ')'
        : '';
      setSuccessMsg(`Savdo sessiyasi muvaffaqiyatli yakunlandi! Sessiya ID: ${res.data.session_id}. Yangi NAV: $${res.data.nav_after}.${distText}`);
      setNotes('');
      setDealTicket('');
      loadData();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || "Sessiyani taqsimlashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="border-b border-white/10 pb-5">
        <h2 className="text-2xl font-black text-white font-['Unbounded',sans-serif]">
          Trading Desk & 50/50 Daromad Taqsimoti
        </h2>
        <span className="text-xs font-semibold text-[#7e95b7] font-mono">
          Professional savdo natijalarini kiritish, dinamik NAV hisoblash va Alpari MT5 monitoringi
        </span>
      </div>

      {/* Main Grid: Form + Simulator + MT5 */}
      <div className="grid gap-8 lg:grid-cols-12">
        
        {/* Left Column: Form & Simulator */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="rounded-3xl border border-white/10 bg-[#0c1427]/85 backdrop-blur-xl p-6 sm:p-8 shadow-2xl">
            <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2 font-['Unbounded',sans-serif]">
              <TrendingUp className="h-5 w-5 text-cyan-400" />
              <span>Yangi Savdo Sessiyasini Kiritish</span>
            </h3>

            {successMsg && (
              <div className="mb-6 flex items-start gap-2.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 p-4 text-xs text-emerald-300 animate-fade-in">
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-emerald-400" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="mb-6 flex items-start gap-2.5 rounded-2xl bg-rose-950/40 border border-rose-500/30 p-4 text-xs text-rose-300 animate-fade-in">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleExecuteSession} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#a3b8d8] mb-1.5 font-mono">
                  Qaysi Pool / Treyder Uchun Sessiya?
                </label>
                <select
                  value={selectedPoolId}
                  onChange={(e) => setSelectedPoolId(Number(e.target.value))}
                  className="w-full rounded-2xl border border-white/15 bg-[#080d1a] py-3 px-4 text-xs font-bold text-white focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
                >
                  {pools.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#080d1a] text-white">
                      {p.pool_type === 'MASTER'
                        ? `${p.name} — NAV: $${p.current_nav} | G‘azna: $${p.total_equity_usd} (${p.total_investors_count} ta investor)`
                        : `${p.name} (${p.trader_name}) — NAV: $${p.current_nav} | Equity: $${p.total_equity_usd} (${p.total_investors_count} ta investor)`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#a3b8d8] mb-1.5 font-mono">
                  Savdo Natijasi (USD) [Musbat: Foyda, Manfiy: Zarar]:
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3.5 font-bold text-[#5d7396] font-mono text-base">$</span>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={grossProfit}
                    onChange={(e) => setGrossProfit(e.target.value)}
                    placeholder="70.00 yoki -30.00"
                    className="w-full rounded-2xl border border-white/15 bg-[#080d1a] py-3 pl-8 pr-4 text-base font-black text-white font-mono focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
                  />
                </div>
              </div>

              {/* Dynamic HWM Split Simulator Box */}
              <div className="rounded-2xl border border-white/10 bg-[#080d1a] p-5 space-y-3 shadow-inner">
                <div className="flex items-center justify-between text-xs font-bold text-[#a3b8d8] uppercase tracking-wider font-mono">
                  <span>Taqsimot Namunasi (Simulyatsiya):</span>
                  <span className="text-cyan-400 font-mono font-bold">NAV: ${simNewNav.toFixed(4)}</span>
                </div>

                {isUnderHWM && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-2.5 text-[11px] font-semibold text-amber-300 flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
                    <span>High Water Mark qoidasi: Fond avvalgi zararni qoplayapti. XF komissiyasi = 0$ (100% investorlarga)!</span>
                  </div>
                )}

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center text-[#d6e3f8]">
                    <span>XF Boshqaruv Komissiyasi:</span>
                    <strong className="text-white font-mono text-sm">+${simXFShare.toFixed(2)}</strong>
                  </div>
                  <div className="flex justify-between items-center text-[#d6e3f8]">
                    <span>Investorlar G‘aznasiga Sof Taqsimot:</span>
                    <strong className={`font-mono text-sm font-bold ${simInvestorsShare >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {simInvestorsShare >= 0 ? '+' : ''}${simInvestorsShare.toFixed(2)}
                    </strong>
                  </div>
                  <div className="flex justify-between items-center text-[#7e95b7] text-[11px] pt-2 border-t border-white/10 font-mono">
                    <span>* Referal bonusi (faqat foydada):</span>
                    <span className="text-purple-400 font-mono font-bold">5% sof foydadan</span>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#a3b8d8] mb-1.5 font-mono">
                    Treyder Modeli:
                  </label>
                  <select
                    value={traderType}
                    onChange={(e) => setTraderType(e.target.value as any)}
                    className="w-full rounded-2xl border border-white/15 bg-[#080d1a] py-3 px-4 text-xs font-bold text-white focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
                  >
                    <option value="XF" className="bg-[#080d1a] text-white">XF Boshqaruvi (50% XF / 50% Investorlar)</option>
                    <option value="EXTERNAL" className="bg-[#080d1a] text-white">Tashqi Treyder (25% XF / 25% Treyder / 50% Investorlar)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#a3b8d8] mb-1.5 font-mono">
                    Deal Ticket (Ixtiyoriy MT5 ID):
                  </label>
                  <input
                    type="text"
                    value={dealTicket}
                    onChange={(e) => setDealTicket(e.target.value)}
                    placeholder="Masalan: 9812401"
                    className="w-full rounded-2xl border border-white/15 bg-[#080d1a] py-3 px-4 text-xs font-bold text-white font-mono focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#a3b8d8] mb-1.5 font-mono">
                  Sessiya Qaydlari / Izoh:
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Masalan: EUR/USD NFP yangiliklari savdosi"
                  className="w-full rounded-2xl border border-white/15 bg-[#080d1a] py-3 px-4 text-xs font-semibold text-white focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 py-4 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 hover:from-cyan-400 hover:to-blue-500 transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
              >
                <span>{loading ? 'Taqsimlanmoqda...' : 'Sessiyani Taqsimlash va Balanslarga O‘tkazish'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

        </div>

        {/* Right Column: Alpari MT5 Monitoring Widget */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="rounded-3xl border border-white/10 bg-[#0c1427]/85 backdrop-blur-xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Activity className="h-4 w-4 text-cyan-400" />
                <span>Alpari MT5 Master Account</span>
              </div>
              <button
                onClick={() => loadData()}
                className="text-[#8fa2c6] hover:text-white p-1 rounded-lg cursor-pointer transition"
                title="Yangilash"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center rounded-xl bg-[#080d1a] p-3 border border-white/10 text-xs shadow-inner">
                <span className="text-[#8fa2c6]">Server Statusi:</span>
                <span className="inline-flex items-center gap-1.5 font-bold text-emerald-400 font-mono">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  {mt5Info?.server || 'Alpari-MT5-Live'}
                </span>
              </div>

              <div className="flex justify-between items-center rounded-xl bg-[#080d1a] p-3 border border-white/10 text-xs shadow-inner">
                <span className="text-[#8fa2c6]">G‘azna / Account Balansi:</span>
                <strong className="text-white font-mono text-sm">
                  ${mt5Info?.balance !== undefined ? Number(mt5Info.balance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : (pool?.total_equity_usd || '0.00')}
                </strong>
              </div>

              <div className="flex justify-between items-center rounded-xl bg-[#080d1a] p-3 border border-white/10 text-xs shadow-inner">
                <span className="text-[#8fa2c6]">Joriy Equity:</span>
                <strong className="text-emerald-400 font-mono text-sm">
                  ${mt5Info?.equity !== undefined ? Number(mt5Info.equity).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : (pool?.total_equity_usd || '0.00')}
                </strong>
              </div>

              <div className="flex justify-between items-center rounded-xl bg-[#080d1a] p-3 border border-white/10 text-xs shadow-inner">
                <span className="text-[#8fa2c6]">Suzuvchi Foyda/Zarar (Floating PnL):</span>
                <strong className="text-amber-400 font-mono text-sm">${mt5Info?.floating_pnl || '0.00'}</strong>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#080d1a] p-4 text-[11px] text-[#8fa2c6] space-y-1 shadow-inner font-mono">
              <strong className="block text-white">Idempotency & Deal Ticket:</strong>
              <p>
                Har bir savdo chiptasi (Ticket) bazada qayd etiladi. Bir xil Deal hech qachon ikki marta hisoblanmaydi.
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* Sessions History Table */}
      <div className="rounded-3xl border border-white/10 bg-[#0c1427]/85 backdrop-blur-xl shadow-2xl overflow-hidden">
        <div className="border-b border-white/10 bg-[#080d1a] p-5">
          <h3 className="text-base font-black text-white font-['Unbounded',sans-serif]">
            Avvalgi Savdo Sessiyalari Tarixi ({sessions.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="border-b border-white/10 bg-[#080d1a] uppercase tracking-wider text-[#8fa2c6] font-mono text-[11px]">
              <tr>
                <th className="py-4 px-6">Sessiya ID & Vaqt</th>
                <th className="py-4 px-6">Yalpi Natija</th>
                <th className="py-4 px-6">XF Ulushi</th>
                <th className="py-4 px-6">Investorlar Ulushi</th>
                <th className="py-4 px-6">NAV O‘zgarishi</th>
                <th className="py-4 px-6">HWM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-medium text-[#d6e3f8]">
              {sessions.map((s) => (
                <tr key={s.id} className="hover:bg-white/[0.04] transition">
                  <td className="py-4 px-6">
                    <strong className="block text-cyan-400 font-mono">{s.session_id}</strong>
                    <span className="block text-[11px] font-bold text-amber-300 font-mono">{s.pool_name || 'XF Master'}</span>
                    <span className="text-[11px] text-[#7e95b7] font-mono">
                      {new Date(s.created_at).toLocaleString('uz-UZ')}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <strong className={`font-mono text-sm font-black ${parseFloat(s.gross_profit_usd) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {parseFloat(s.gross_profit_usd) >= 0 ? '+' : ''}${s.gross_profit_usd}
                    </strong>
                  </td>
                  <td className="py-4 px-6 font-mono text-white">
                    ${s.xf_share_usd}
                  </td>
                  <td className="py-4 px-6">
                    <strong className="font-mono text-emerald-400">
                      ${s.investors_share_usd}
                    </strong>
                  </td>
                  <td className="py-4 px-6 font-mono text-[#8fa2c6]">
                    ${s.nav_before} → <strong className="text-amber-400 font-mono">${s.nav_after}</strong>
                  </td>
                  <td className="py-4 px-6 font-mono text-amber-400">
                    ${s.hwm_after}
                  </td>
                </tr>
              ))}
              {sessions.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#7e95b7] font-mono">
                    Hozircha sessiyalar tarixi mavjud emas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
