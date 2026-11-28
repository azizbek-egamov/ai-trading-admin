import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { InvestmentPool, TradeSession, DepositRequest, WithdrawalRequest, PropExam } from '../types';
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
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm crm-card relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Jami Fond Kapitali</span>
            <div className="rounded-xl bg-amber-50 p-2 text-amber-700 border border-amber-200">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono truncate">
            ${pool ? Number(pool.total_equity_usd).toLocaleString() : '0.00'}
          </div>
          <div className="mt-2 text-xs font-semibold text-emerald-700 flex items-center gap-1">
            <span>Units: {pool?.total_units || '0.0000'}</span>
          </div>
        </div>

        {/* Current NAV & HWM Card */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm crm-card">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Joriy NAV & HWM</span>
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-700 border border-emerald-200">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700 font-mono truncate">
            ${pool?.current_nav || '1.0000'}
          </div>
          <div className="mt-2 text-xs font-semibold text-slate-500 flex items-center gap-1">
            <span>HWM: <strong className="text-amber-800 font-mono">${pool?.nav_high_water_mark || '1.0000'}</strong></span>
          </div>
        </div>

        {/* Active Investors Count */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm crm-card">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Faol Investorlar</span>
            <div className="rounded-xl bg-blue-50 p-2 text-blue-700 border border-blue-200">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono truncate">
            {pool?.total_investors_count || 0}
          </div>
          <div className="mt-2 text-xs font-semibold text-slate-500">
            Haqiqiy faol unit egalari
          </div>
        </div>

        {/* Pending Actions Alert */}
        <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-6 shadow-sm crm-card">
          <div className="flex items-center justify-between text-amber-800 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Kutilayotgan Amallar</span>
            <div className="rounded-xl bg-amber-100 p-2 text-amber-800 border border-amber-300">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-800 font-mono truncate">
            {deposits.length + withdrawals.length + propExams.length}
          </div>
          <div className="mt-2 text-xs font-semibold text-slate-600">
            {deposits.length} depozit • {withdrawals.length} chiqim • {propExams.length} prop
          </div>
        </div>

      </div>

      {/* 2. Interactive NAV Dynamic Chart */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-black text-slate-900">
              Fond NAV Qiymati Dinamikasi
            </h3>
            <span className="text-xs font-semibold text-slate-500">
              Dinamik NAV o‘zgarishlari va savdo sessiyalari tarixi
            </span>
          </div>

          <button
            onClick={() => navigate('/trading')}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-2.5 text-xs font-black text-slate-950 shadow-sm hover:from-amber-400 hover:to-amber-500 transition cursor-pointer"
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
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis domain={['auto', 'auto']} stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#cbd5e1',
                    borderRadius: '12px',
                    color: '#0f172a',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Area type="monotone" dataKey="nav" stroke="#d97706" strokeWidth={3} fill="url(#navGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400 text-xs font-bold">
              Grafik ma'lumotlari mavjud emas
            </div>
          )}
        </div>
      </div>

      {/* 3. Fast Actions Grid: Deposits, Withdrawals, Prop */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Pending Deposits Box */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <CreditCard className="h-4 w-4 text-emerald-600" />
              <span>Kutilayotgan Depozitlar ({deposits.length})</span>
            </div>
            <button
              onClick={() => navigate('/deposits')}
              className="text-xs text-amber-700 hover:underline font-bold cursor-pointer"
            >
              Barchasi →
            </button>
          </div>

          <div className="space-y-2">
            {deposits.slice(0, 3).map((dep) => (
              <div key={dep.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 border border-slate-200 text-xs">
                <div>
                  <strong className="block text-slate-900">{dep.user_name}</strong>
                  <span className="text-[11px] text-slate-600 font-mono">${dep.amount_usd} ({Number(dep.amount_uzs).toLocaleString()} UZS)</span>
                </div>
                <button
                  onClick={() => navigate('/deposits')}
                  className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 border border-emerald-200 hover:bg-emerald-100 cursor-pointer shadow-2xs"
                >
                  Ko‘rish
                </button>
              </div>
            ))}
            {deposits.length === 0 && (
              <p className="text-center py-6 text-xs text-slate-400 font-semibold">Kutilayotgan cheklar yo‘q</p>
            )}
          </div>
        </div>

        {/* Pending Withdrawals Box */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <ArrowUpRight className="h-4 w-4 text-rose-600" />
              <span>Pul Yechish So‘rovlari ({withdrawals.length})</span>
            </div>
            <button
              onClick={() => navigate('/withdrawals')}
              className="text-xs text-amber-700 hover:underline font-bold cursor-pointer"
            >
              Barchasi →
            </button>
          </div>

          <div className="space-y-2">
            {withdrawals.slice(0, 3).map((w) => (
              <div key={w.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 border border-slate-200 text-xs">
                <div>
                  <strong className="block text-slate-900">{w.user_name}</strong>
                  <span className="text-[11px] text-rose-600 font-mono font-bold">${w.amount_usd}</span>
                </div>
                <button
                  onClick={() => navigate('/withdrawals')}
                  className="rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 border border-rose-200 hover:bg-rose-100 cursor-pointer shadow-2xs"
                >
                  To‘lash
                </button>
              </div>
            ))}
            {withdrawals.length === 0 && (
              <p className="text-center py-6 text-xs text-slate-400 font-semibold">Pul yechish arizalari yo‘q</p>
            )}
          </div>
        </div>

        {/* Prop Exam Box */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <Zap className="h-4 w-4 text-amber-600" />
              <span>Prop Saralash ({propExams.length})</span>
            </div>
            <button
              onClick={() => navigate('/prop-desk')}
              className="text-xs text-amber-700 hover:underline font-bold cursor-pointer"
            >
              Barchasi →
            </button>
          </div>

          <div className="space-y-2">
            {propExams.slice(0, 3).map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 border border-slate-200 text-xs">
                <div>
                  <strong className="block text-slate-900">{p.user_name}</strong>
                  <span className="text-[11px] text-amber-800 font-bold">100,000 UZS to‘landi</span>
                </div>
                <button
                  onClick={() => navigate('/prop-desk')}
                  className="rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 border border-amber-200 hover:bg-amber-100 cursor-pointer shadow-2xs"
                >
                  MT5 Berish
                </button>
              </div>
            ))}
            {propExams.length === 0 && (
              <p className="text-center py-6 text-xs text-slate-400 font-semibold">Yangi arizalar yo‘q</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
