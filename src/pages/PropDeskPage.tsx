import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { PropExam } from '../types';
import { ReceiptViewer } from '../components/ReceiptViewer';
import {
  Zap,
  CheckCircle2,
  XCircle,
  Eye,
  Key,
  Award,
  Search,
  ShieldCheck,
  AlertTriangle,
  FileCheck
} from 'lucide-react';

export const PropDeskPage: React.FC = () => {
  const [exams, setExams] = useState<PropExam[]>([]);
  const [filter, setFilter] = useState<string>('PENDING_PAYMENT_APPROVAL');
  const [search, setSearch] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);

  // MT5 Modal
  const [activeExam, setActiveExam] = useState<PropExam | null>(null);
  const [mt5Login, setMt5Login] = useState('');
  const [mt5Password, setMt5Password] = useState('');
  const [mt5Server, setMt5Server] = useState('Alpari-MT5-Demo');
  const [demoBalance, setDemoBalance] = useState('10000.00');

  // Rule Evaluator Modal
  const [evalExam, setEvalExam] = useState<PropExam | null>(null);
  const [evalEquity, setEvalEquity] = useState('10000.00');
  const [evalDailyLoss, setEvalDailyLoss] = useState('0.00');

  const fetchExams = async () => {
    try {
      const url = filter === 'ALL' ? '/prop/admin/exams/' : `/prop/admin/exams/?status=${filter}`;
      const res = await api.get(url);
      setExams(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchExams();
  }, [filter]);

  // MT5 demo hisob biriktirish
  const handleApproveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeExam || !mt5Login || !mt5Password) return;

    try {
      await api.post(`/prop/admin/exams/${activeExam.id}/approve/`, {
        mt5_login: mt5Login,
        mt5_password: mt5Password,
        mt5_server: mt5Server,
        demo_balance_usd: demoBalance,
      });
      alert("Alpari MT5 Demo hisob ma'lumotlari ishtirokchiga taqdim etildi va imtihon faollashtirildi!");
      setActiveExam(null);
      setMt5Login('');
      setMt5Password('');
      fetchExams();
    } catch (err: any) {
      alert(err.response?.data?.error || "Xatolik yuz berdi");
    }
  };

  // Jonli qoidalar tekshiruvi (Rule Evaluator)
  const handleEvaluateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evalExam) return;

    try {
      const res = await api.post(`/prop/admin/exams/${evalExam.id}/evaluate/`, {
        current_equity_usd: evalEquity,
        current_daily_loss_usd: evalDailyLoss,
      });

      const updated: PropExam = res.data;
      if (updated.status === 'PASSED') {
        alert("🎉 TABRIKLAYMIZ! Treyder maqsadga erishdi (Status: PASSED). Rasmiy sertifikat berildi!");
      } else if (updated.status === 'FAILED') {
        alert(`❌ Qoidalar buzildi (Status: FAILED). Sababi: ${updated.failure_reason}`);
      } else {
        alert(`Imtihon faol davom etmoqda. Joriy Equity: $${updated.current_equity_usd}`);
      }

      setEvalExam(null);
      fetchExams();
    } catch (err: any) {
      alert(err.response?.data?.error || "Xatolik");
    }
  };

  const filtered = exams.filter((x) =>
    x.user_name.toLowerCase().includes(search.toLowerCase()) ||
    x.user_phone.includes(search) ||
    x.exam_id.includes(search) ||
    x.mt5_login?.includes(search)
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-2xl font-black text-slate-900">
            Prop-Trading Saralash Markazi (Prop Desk)
          </h2>
          <span className="text-xs font-medium text-slate-500">
            100 000 so‘mlik saralash arizalari, MT5 demo hisob berish va jonli qoidalar nazorati
          </span>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-100 p-1">
          {[
            { id: 'PENDING_PAYMENT_APPROVAL', label: 'To‘lov kutilmoqda' },
            { id: 'ACTIVE', label: 'Faol (Savdoda)' },
            { id: 'PASSED', label: 'O‘tganlar' },
            { id: 'FAILED', label: 'Yiqilganlar' },
            { id: 'ALL', label: 'Barchasi' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                filter === tab.id
                  ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ism, telefon, Exam ID yoki MT5 Login..."
          className="w-full rounded-2xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-xs font-bold text-slate-900 placeholder-slate-400 focus:border-amber-500 focus:outline-none shadow-xs"
        />
      </div>

      {/* Table */}
      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="border-b border-slate-200 bg-slate-50 uppercase tracking-wider text-slate-500 font-bold">
              <tr>
                <th className="py-4 px-6">ID & Vaqt</th>
                <th className="py-4 px-6">Ishtirokchi</th>
                <th className="py-4 px-6">To‘lov Cheki</th>
                <th className="py-4 px-6">MT5 Demo Hisob</th>
                <th className="py-4 px-6">Joriy Equity</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Boshqaruv</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.map((x) => (
                <tr key={x.id} className="hover:bg-slate-50 transition">
                  <td className="py-4 px-6">
                    <strong className="block text-slate-900 font-mono">{x.exam_id}</strong>
                    <span className="text-[11px] text-slate-400">
                      {new Date(x.created_at).toLocaleString('uz-UZ')}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="block font-bold text-slate-900">{x.user_name}</span>
                    <span className="text-[11px] font-mono text-slate-500">{x.user_phone}</span>
                  </td>
                  <td className="py-4 px-6">
                    {x.receipt_image ? (
                      <button
                        onClick={() => setSelectedReceipt(x.receipt_image!)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 hover:bg-slate-100 hover:text-slate-900 shadow-xs"
                      >
                        <Eye className="h-3.5 w-3.5 text-amber-600" />
                        <span>Chek</span>
                      </button>
                    ) : (
                      <span className="text-slate-400">Yo‘q</span>
                    )}
                  </td>
                  <td className="py-4 px-6 font-mono">
                    {x.mt5_login ? (
                      <div>
                        <strong className="text-slate-900 block">Login: {x.mt5_login}</strong>
                        <span className="text-[11px] text-slate-500">Pass: {x.mt5_password}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Berilmagan</span>
                    )}
                  </td>
                  <td className="py-4 px-6 font-mono">
                    <strong className="text-emerald-600 block font-bold text-sm">
                      ${x.current_equity_usd || x.demo_balance_usd}
                    </strong>
                    <span className="text-[10px] text-slate-400">
                      Max: ${x.highest_equity_usd || x.demo_balance_usd}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    {x.status === 'PENDING_PAYMENT_APPROVAL' && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-black text-amber-800 border border-amber-200">
                        To‘lov kutilmoqda
                      </span>
                    )}
                    {x.status === 'ACTIVE' && (
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-black text-blue-700 border border-blue-200 animate-pulse">
                        Faol Savdoda
                      </span>
                    )}
                    {x.status === 'PASSED' && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-black text-emerald-800 border border-emerald-200 flex items-center gap-1 w-fit">
                        <Award className="h-3 w-3" />
                        <span>O‘tdi (Kapital beriladi)</span>
                      </span>
                    )}
                    {x.status === 'FAILED' && (
                      <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-black text-rose-700 border border-rose-200">
                        Yiqildi
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-right">
                    {x.status === 'PENDING_PAYMENT_APPROVAL' && (
                      <button
                        onClick={() => { setActiveExam(x); setDemoBalance(x.demo_balance_usd || '10000.00'); }}
                        className="rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-3.5 py-1.5 text-xs font-black text-slate-950 shadow-sm hover:from-amber-400 hover:to-amber-500 transition cursor-pointer"
                      >
                        MT5 Demo Berish
                      </button>
                    )}
                    {x.status === 'ACTIVE' && (
                      <button
                        onClick={() => { setEvalExam(x); setEvalEquity(x.current_equity_usd || '10000.00'); }}
                        className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 transition cursor-pointer"
                      >
                        Qoidalarni Tekshirish
                      </button>
                    )}
                    {x.status === 'PASSED' && x.certificate_url && (
                      <span className="text-emerald-600 text-xs font-bold inline-flex items-center gap-1">
                        <FileCheck className="h-4 w-4" />
                        <span>Sertifikat tayyor</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-bold">
                    Prop arizalari topilmadi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal 1: MT5 Credentials Dialog */}
      {activeExam && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setActiveExam(null); }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl">
            <h3 className="text-lg font-black text-slate-900 mb-2">
              Alpari MT5 Demo Hisobini Berish
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Ishtirokchi: <strong className="text-slate-900">{activeExam.user_name}</strong> (100 000 UZS to‘langan)
            </p>

            <form onSubmit={handleApproveExam} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  MT5 Demo Login:
                </label>
                <input
                  type="text"
                  required
                  value={mt5Login}
                  onChange={(e) => setMt5Login(e.target.value)}
                  placeholder="Masalan: 9812401"
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 px-4 text-sm text-slate-900 font-mono font-bold focus:border-amber-500 focus:outline-none shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  MT5 Parol:
                </label>
                <input
                  type="text"
                  required
                  value={mt5Password}
                  onChange={(e) => setMt5Password(e.target.value)}
                  placeholder="Demo trader paroli"
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 px-4 text-sm text-slate-900 font-mono focus:border-amber-500 focus:outline-none shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Server Nomi:
                </label>
                <input
                  type="text"
                  value={mt5Server}
                  onChange={(e) => setMt5Server(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 px-4 text-sm text-slate-900 focus:border-amber-500 focus:outline-none shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Boshlang‘ich Balans (USD):
                </label>
                <input
                  type="number"
                  value={demoBalance}
                  onChange={(e) => setDemoBalance(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 px-4 text-sm text-slate-900 font-mono font-bold focus:border-amber-500 focus:outline-none shadow-xs"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveExam(null)}
                  className="w-1/2 rounded-xl border border-slate-300 bg-white py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="w-1/2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 py-3 text-xs font-black text-slate-950 shadow-md hover:from-amber-400 hover:to-amber-500 transition cursor-pointer"
                >
                  Faollashtirish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Rule Engine Evaluator */}
      {evalExam && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setEvalExam(null); }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl">
            <h3 className="text-lg font-black text-slate-900 mb-1">
              Imtihon Qoidalarini Baholash
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Ishtirokchi: <strong className="text-slate-900">{evalExam.user_name}</strong> (Login: {evalExam.mt5_login})
            </p>

            {/* Rules Reminder */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-1.5 mb-5 text-slate-700">
              <div className="flex justify-between">
                <span>Maqsad (Target):</span>
                <strong className="text-emerald-600 font-bold">+9% ($10,900)</strong>
              </div>
              <div className="flex justify-between">
                <span>Maksimal Zarar (Max Loss):</span>
                <strong className="text-rose-600 font-bold">-6% ($9,400)</strong>
              </div>
              <div className="flex justify-between">
                <span>Kunlik Zarar (Daily Loss):</span>
                <strong className="text-amber-700 font-bold">-4% ($400)</strong>
              </div>
            </div>

            <form onSubmit={handleEvaluateExam} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Joriy Equity (USD):
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={evalEquity}
                  onChange={(e) => setEvalEquity(e.target.value)}
                  placeholder="Masalan: 10950.00 yoki 9350.00"
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 px-4 text-sm text-slate-900 font-mono font-bold focus:border-amber-500 focus:outline-none shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Bugungi Zarar (USD) [Agar bo‘lsa]:
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={evalDailyLoss}
                  onChange={(e) => setEvalDailyLoss(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 px-4 text-sm text-slate-900 font-mono focus:border-amber-500 focus:outline-none shadow-xs"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEvalExam(null)}
                  className="w-1/2 rounded-xl border border-slate-300 bg-white py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="w-1/2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 py-3 text-xs font-black text-white shadow-md hover:from-blue-500 hover:to-blue-600 transition cursor-pointer"
                >
                  Tekshirish va Qaror
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fullscreen Receipt Modal */}
      <ReceiptViewer
        imageUrl={selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />

    </div>
  );
};
