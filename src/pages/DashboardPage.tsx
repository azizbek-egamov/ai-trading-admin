import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { InvestmentPool, DepositRequest, WithdrawalRequest, PropExam } from '../types';
import {
  TrendingUp,
  DollarSign,
  Users,
  CreditCard,
  ArrowUpRight,
  Zap,
  ArrowRight,
  Clock
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  const [pool, setPool] = useState<InvestmentPool | null>(null);
  const [navHistory, setNavHistory] = useState<any[]>([]);
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [propExams, setPropExams] = useState<PropExam[]>([]);
  const [, setLoading] = useState(true);

  const loadDashboardData = async () => {
    try {
      const [poolRes, navRes, , depRes, withRes, propRes] = await Promise.all([
        api.get('/invest/pool/'),
        api.get('/invest/nav-history/'),
        api.get('/invest/sessions/'),
        api.get('/billing/admin/deposits/?status=PENDING'),
        api.get('/billing/admin/withdrawals/?status=PENDING'),
        api.get('/prop/admin/exams/?status=PENDING_PAYMENT_APPROVAL'),
      ]);

      setPool(poolRes.data);
      setNavHistory(navRes.data);
      setDeposits(depRes.data);
      setWithdrawals(withRes.data);
      setPropExams(propRes.data);
    } catch (e) {
      console.error("Dashboard error", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const chartData = navHistory.map((h) => ({
    time: new Date(h.recorded_at).toLocaleDateString('uz-UZ', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    nav: parseFloat(h.nav),
    equity: parseFloat(h.total_equity_usd)
  })).reverse();

  return (
    <div className="space-y-8">
      
      {/* 1. TOP KPI Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        
        {/* Total Equity Card */}
        <div className="rounded-3xl border border-white/10 bg-[#0c1427]/80 backdrop-blur-xl p-6 shadow-2xl crm-card relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-6 -mr-6 w-28 h-28 bg-cyan-500/10 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between text-[#8fa2c6] mb-3">
            <span className="text-xs font-bold uppercase tracking-wider font-mono">Jami Fond Kapitali</span>
            <div className="rounded-xl bg-cyan-500/15 p-2 text-cyan-300 border border-cyan-500/30">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white font-mono truncate">
            ${pool ? Number(pool.total_equity_usd).toLocaleString() : '0.00'}
          </div>
          <div className="mt-2 text-xs font-semibold text-emerald-400 flex items-center gap-1 font-mono">
            <span>Units: {pool?.total_units || '0.0000'}</span>
          </div>
        </div>

        {/* Current NAV & HWM Card */}
        <div className="rounded-3xl border border-white/10 bg-[#0c1427]/80 backdrop-blur-xl p-6 shadow-2xl crm-card">
          <div className="flex items-center justify-between text-[#8fa2c6] mb-3">
            <span className="text-xs font-bold uppercase tracking-wider font-mono">Joriy NAV & HWM</span>
            <div className="rounded-xl bg-emerald-500/15 p-2 text-emerald-400 border border-emerald-500/30">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono truncate">
            ${pool?.current_nav || '1.0000'}
          </div>
          <div className="mt-2 text-xs font-semibold text-[#8fa2c6] flex items-center gap-1 font-mono">
            <span>HWM: <strong className="text-amber-400 font-mono">${pool?.nav_high_water_mark || '1.0000'}</strong></span>
          </div>
        </div>

        {/* Active Investors Count */}
        <div className="rounded-3xl border border-white/10 bg-[#0c1427]/80 backdrop-blur-xl p-6 shadow-2xl crm-card">
          <div className="flex items-center justify-between text-[#8fa2c6] mb-3">
            <span className="text-xs font-bold uppercase tracking-wider font-mono">Faol Investorlar</span>
            <div className="rounded-xl bg-blue-500/15 p-2 text-blue-400 border border-blue-500/30">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white font-mono truncate">
            {pool?.total_investors_count || 0}
          </div>
          <div className="mt-2 text-xs font-semibold text-[#8fa2c6]">
            Haqiqiy faol unit egalari
          </div>
        </div>

        {/* Pending Actions Alert */}
        <div className="rounded-3xl border border-amber-500/30 bg-amber-950/20 backdrop-blur-xl p-6 shadow-2xl crm-card">
          <div className="flex items-center justify-between text-amber-300 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider font-mono">Kutilayotgan Amallar</span>
            <div className="rounded-xl bg-amber-500/20 p-2 text-amber-300 border border-amber-500/35">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-400 font-mono truncate">
            {deposits.length + withdrawals.length + propExams.length}
          </div>
          <div className="mt-2 text-xs font-semibold text-[#cbd5e1] font-mono">
            {deposits.length} depozit • {withdrawals.length} chiqim • {propExams.length} prop
          </div>
        </div>

      </div>

      {/* 2. Interactive NAV Dynamic Chart */}
      <div className="rounded-3xl border border-white/10 bg-[#0c1427]/80 backdrop-blur-xl p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-black text-white font-['Unbounded',sans-serif]">
              Fond NAV Qiymati Dinamikasi
            </h3>
            <span className="text-xs font-semibold text-[#7e95b7] font-mono">
              Dinamik NAV o‘zgarishlari va savdo sessiyalari tarixi
            </span>
          </div>

          <button
            onClick={() => navigate('/trading')}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-cyan-500/25 hover:from-cyan-400 hover:to-blue-500 transition cursor-pointer"
          >
            <span>Yangi Sessiya Kiritish (50/50)</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="h-72 w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="navGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3fe0ff" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#3fe0ff" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#5d7396" fontSize={11} tickLine={false} />
                <YAxis domain={['auto', 'auto']} stroke="#5d7396" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#080d1a',
                    borderColor: 'rgba(63, 224, 255, 0.3)',
                    borderRadius: '12px',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.7)',
                  }}
                />
                <Area type="monotone" dataKey="nav" stroke="#3fe0ff" strokeWidth={3} fill="url(#navGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-[#5d7396] text-xs font-bold font-mono">
              Grafik ma'lumotlari mavjud emas
            </div>
          )}
        </div>
      </div>

      {/* 3. Fast Actions Grid: Deposits, Withdrawals, Prop */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Pending Deposits Box */}
        <div className="rounded-3xl border border-white/10 bg-[#0c1427]/80 backdrop-blur-xl p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <CreditCard className="h-4 w-4 text-emerald-400" />
              <span>Kutilayotgan Depozitlar ({deposits.length})</span>
            </div>
            <button
              onClick={() => navigate('/deposits')}
              className="text-xs text-cyan-400 hover:text-cyan-300 hover:underline font-bold cursor-pointer"
            >
              Barchasi →
            </button>
          </div>

          <div className="space-y-2">
            {deposits.slice(0, 3).map((dep) => (
              <div key={dep.id} className="flex items-center justify-between rounded-xl bg-[#080d1a] p-3 border border-white/10 text-xs shadow-inner">
                <div>
                  <strong className="block text-white">{dep.user_name}</strong>
                  <span className="text-[11px] text-[#8fa2c6] font-mono">${dep.amount_usd} ({Number(dep.amount_uzs).toLocaleString()} UZS)</span>
                </div>
                <button
                  onClick={() => navigate('/deposits')}
                  className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 cursor-pointer shadow-sm"
                >
                  Ko‘rish
                </button>
              </div>
            ))}
            {deposits.length === 0 && (
              <p className="text-center py-6 text-xs text-[#5d7396] font-semibold">Kutilayotgan cheklar yo‘q</p>
            )}
          </div>
        </div>

        {/* Pending Withdrawals Box */}
        <div className="rounded-3xl border border-white/10 bg-[#0c1427]/80 backdrop-blur-xl p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <ArrowUpRight className="h-4 w-4 text-rose-400" />
              <span>Pul Yechish So‘rovlari ({withdrawals.length})</span>
            </div>
            <button
              onClick={() => navigate('/withdrawals')}
              className="text-xs text-cyan-400 hover:text-cyan-300 hover:underline font-bold cursor-pointer"
            >
              Barchasi →
            </button>
          </div>

          <div className="space-y-2">
            {withdrawals.slice(0, 3).map((w) => (
              <div key={w.id} className="flex items-center justify-between rounded-xl bg-[#080d1a] p-3 border border-white/10 text-xs shadow-inner">
                <div>
                  <strong className="block text-white">{w.user_name}</strong>
                  <span className="text-[11px] text-rose-400 font-mono font-bold">${w.amount_usd}</span>
                </div>
                <button
                  onClick={() => navigate('/withdrawals')}
                  className="rounded-lg bg-rose-500/15 px-2.5 py-1 text-[11px] font-bold text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 cursor-pointer shadow-sm"
                >
                  To‘lash
                </button>
              </div>
            ))}
            {withdrawals.length === 0 && (
              <p className="text-center py-6 text-xs text-[#5d7396] font-semibold">Pul yechish arizalari yo‘q</p>
            )}
          </div>
        </div>

        {/* Prop Exam Box */}
        <div className="rounded-3xl border border-white/10 bg-[#0c1427]/80 backdrop-blur-xl p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <Zap className="h-4 w-4 text-amber-400" />
              <span>Prop Saralash ({propExams.length})</span>
            </div>
            <button
              onClick={() => navigate('/prop-desk')}
              className="text-xs text-cyan-400 hover:text-cyan-300 hover:underline font-bold cursor-pointer"
            >
              Barchasi →
            </button>
          </div>

          <div className="space-y-2">
            {propExams.slice(0, 3).map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl bg-[#080d1a] p-3 border border-white/10 text-xs shadow-inner">
                <div>
                  <strong className="block text-white">{p.user_name}</strong>
                  <span className="text-[11px] text-amber-400 font-bold font-mono">100,000 UZS to‘landi</span>
                </div>
                <button
                  onClick={() => navigate('/prop-desk')}
                  className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 cursor-pointer shadow-sm"
                >
                  MT5 Berish
                </button>
              </div>
            ))}
            {propExams.length === 0 && (
              <p className="text-center py-6 text-xs text-[#5d7396] font-semibold">Yangi arizalar yo‘q</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
