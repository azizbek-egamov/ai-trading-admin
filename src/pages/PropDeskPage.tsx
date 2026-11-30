import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { PropExam } from '../types';
import { ReceiptViewer } from '../components/ReceiptViewer';
import { useModalAnimation } from '../hooks/useModalAnimation';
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
  FileCheck,
  X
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h2 className="text-2xl font-black text-white font-['Unbounded',sans-serif]">
            Prop-Trading Saralash Markazi (Prop Desk)
          </h2>
          <span className="text-xs font-medium text-[#7e95b7] font-mono">
            100 000 so‘mlik saralash arizalari, MT5 demo hisob berish va jonli qoidalar nazorati
          </span>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/10 bg-[#080d1a] p-1 shadow-inner">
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
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/25 font-black'
                  : 'text-[#8fa2c6] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-[#5d7396]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ism, telefon, Exam ID yoki MT5 Login..."
          className="w-full rounded-2xl border border-white/15 bg-[#080d1a] py-3 pl-10 pr-4 text-xs font-bold text-white placeholder-[#5d7396] focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
        />
      </div>

      {/* Table */}
      <div className="rounded-3xl border border-white/10 bg-[#0c1427]/85 backdrop-blur-xl shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="border-b border-white/10 bg-[#080d1a] uppercase tracking-wider text-[#8fa2c6] font-mono text-[11px]">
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
            <tbody className="divide-y divide-white/5 font-medium text-[#d6e3f8]">
              {filtered.map((x) => (
                <tr key={x.id} className="hover:bg-white/[0.04] transition">
                  <td className="py-4 px-6">
                    <strong className="block text-cyan-400 font-mono">{x.exam_id}</strong>
                    <span className="text-[11px] text-[#7e95b7] font-mono">
                      {new Date(x.created_at).toLocaleString('uz-UZ')}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="block font-bold text-white">{x.user_name}</span>
                    <span className="text-[11px] font-mono text-[#8fa2c6]">{x.user_phone}</span>
                  </td>
                  <td className="py-4 px-6">
                    {x.receipt_image ? (
                      <button
                        onClick={() => setSelectedReceipt(x.receipt_image!)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#080d1a] px-2.5 py-1 text-[#d6e3f8] hover:bg-white/10 hover:text-white shadow-inner cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5 text-cyan-400" />
                        <span>Chek</span>
                      </button>
                    ) : (
                      <span className="text-[#5d7396]">Yo‘q</span>
                    )}
                  </td>
                  <td className="py-4 px-6 font-mono">
                    {x.mt5_login ? (
                      <div>
                        <strong className="text-white block">Login: {x.mt5_login}</strong>
                        <span className="text-[11px] text-[#8fa2c6]">Pass: {x.mt5_password}</span>
                      </div>
                    ) : (
                      <span className="text-[#5d7396] italic">Berilmagan</span>
                    )}
                  </td>
                  <td className="py-4 px-6 font-mono">
                    <strong className="text-emerald-400 block font-bold text-sm">
                      ${x.current_equity_usd || x.demo_balance_usd}
                    </strong>
                    <span className="text-[10px] text-[#7e95b7]">
                      Max: ${x.highest_equity_usd || x.demo_balance_usd}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    {x.status === 'PENDING_PAYMENT_APPROVAL' && (
                      <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-300 border border-amber-500/30">
                        To‘lov kutilmoqda
                      </span>
                    )}
                    {x.status === 'ACTIVE' && (
                      <span className="rounded-full bg-cyan-500/15 px-2.5 py-1 text-[11px] font-bold text-cyan-300 border border-cyan-500/30 animate-pulse">
                        Faol Savdoda
                      </span>
                    )}
                    {x.status === 'PASSED' && (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300 border border-emerald-500/30 flex items-center gap-1 w-fit">
                        <Award className="h-3 w-3 text-emerald-400" />
                        <span>O‘tdi (Kapital beriladi)</span>
                      </span>
                    )}
                    {x.status === 'FAILED' && (
                      <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-[11px] font-bold text-rose-300 border border-rose-500/30">
                        Yiqildi
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-right">
                    {x.status === 'PENDING_PAYMENT_APPROVAL' && (
                      <button
                        onClick={() => { setActiveExam(x); setDemoBalance(x.demo_balance_usd || '10000.00'); }}
                        className="rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-md shadow-amber-950/40 hover:from-amber-400 hover:to-amber-500 transition cursor-pointer"
                      >
                        MT5 Demo Berish
                      </button>
                    )}
                    {x.status === 'ACTIVE' && (
                      <button
                        onClick={() => { setEvalExam(x); setEvalEquity(x.current_equity_usd || '10000.00'); }}
                        className="rounded-xl border border-cyan-500/30 bg-cyan-500/15 px-3.5 py-1.5 text-xs font-bold text-cyan-300 hover:bg-cyan-500/25 transition cursor-pointer"
                      >
                        Qoidalarni Tekshirish
                      </button>
                    )}
                    {x.status === 'PASSED' && x.certificate_url && (
                      <span className="text-emerald-400 text-xs font-bold inline-flex items-center gap-1 font-mono">
                        <FileCheck className="h-4 w-4" />
                        <span>Sertifikat tayyor</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#7e95b7] font-mono">
                    Prop arizalari topilmadi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal 1: MT5 Credentials Dialog */}
      <ApproveExamModal
        exam={activeExam}
        onClose={() => setActiveExam(null)}
        onApproved={() => {
          setActiveExam(null);
          fetchExams();
        }}
      />

      {/* Modal 2: Rule Engine Evaluator */}
      <EvaluateExamModal
        exam={evalExam}
        onClose={() => setEvalExam(null)}
        onEvaluated={() => {
          setEvalExam(null);
          fetchExams();
        }}
      />

      {/* Fullscreen Receipt Modal */}
      <ReceiptViewer
        imageUrl={selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />

    </div>
  );
};

// ============================================================================
// SILLIQ ANIMATSIYALI MT5 DEMO HISOB MODALI
// ============================================================================
interface ApproveExamModalProps {
  exam: PropExam | null;
  onClose: () => void;
  onApproved: () => void;
}

const ApproveExamModal: React.FC<ApproveExamModalProps> = ({ exam, onClose, onApproved }) => {
  const { isRendered, triggerClose, backdropClasses, cardClasses } = useModalAnimation({
    isOpen: Boolean(exam),
    onClose,
  });

  const activeExamRef = React.useRef(exam);
  if (exam) activeExamRef.current = exam;
  const currentExam = exam || activeExamRef.current;

  const [mt5Login, setMt5Login] = useState('');
  const [mt5Password, setMt5Password] = useState('');
  const [mt5Server, setMt5Server] = useState('Alpari-MT5-Demo');
  const [demoBalance, setDemoBalance] = useState('10000.00');
  const [loading, setLoading] = useState(false);

  if (!isRendered || !currentExam) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post(`/prop/admin/exams/${currentExam.id}/approve/`, {
        mt5_login: mt5Login,
        mt5_password: mt5Password,
        mt5_server: mt5Server,
        demo_balance_usd: demoBalance,
      });
      alert("Alpari MT5 Demo hisob ma'lumotlari ishtirokchiga taqdim etildi va imtihon faollashtirildi!");
      triggerClose();
      onApproved();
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
      <div className={`${cardClasses} relative w-full max-w-md rounded-3xl border border-white/10 bg-[#0c1427]/95 backdrop-blur-2xl p-5 sm:p-7 shadow-2xl text-white my-auto max-h-[92vh] overflow-y-auto`}>
        <div className="flex items-center justify-between pb-3 mb-2 border-b border-white/10 gap-3">
          <h3 className="text-sm sm:text-base font-black text-white font-['Unbounded',sans-serif] truncate">
            Alpari MT5 Demo Hisobini Berish
          </h3>
          <button
            onClick={triggerClose}
            className="rounded-lg p-1.5 text-[#8fa2c6] hover:bg-white/10 hover:text-white transition cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="text-xs text-[#8fa2c6] mb-5 truncate">
          Ishtirokchi: <strong className="text-white">{currentExam.user_name}</strong> (100 000 UZS to‘langan)
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
              MT5 Demo Login:
            </label>
            <input
              type="text"
              required
              value={mt5Login}
              onChange={(e) => setMt5Login(e.target.value)}
              placeholder="Masalan: 9812401"
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-3 px-4 text-sm text-white font-mono font-bold focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
              MT5 Parol:
            </label>
            <input
              type="text"
              required
              value={mt5Password}
              onChange={(e) => setMt5Password(e.target.value)}
              placeholder="Demo trader paroli"
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-3 px-4 text-sm text-white font-mono focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
              Server Nomi:
            </label>
            <input
              type="text"
              value={mt5Server}
              onChange={(e) => setMt5Server(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-3 px-4 text-sm text-white focus:border-cyan-500 focus:outline-none shadow-inner"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
              Boshlang‘ich Balans (USD):
            </label>
            <input
              type="number"
              value={demoBalance}
              onChange={(e) => setDemoBalance(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-3 px-4 text-sm text-white font-mono font-bold focus:border-cyan-500 focus:outline-none shadow-inner"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={triggerClose}
              className="w-1/2 rounded-xl border border-white/15 bg-[#080d1a] py-3 text-xs font-bold text-[#8fa2c6] hover:text-white hover:bg-white/5 transition cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-1/2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 py-3 text-xs font-bold text-slate-950 shadow-md shadow-amber-950/40 hover:from-amber-400 hover:to-amber-500 transition cursor-pointer disabled:opacity-50"
            >
              {loading ? "Faollashtirilmoqda..." : "Faollashtirish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ============================================================================
// SILLIQ ANIMATSIYALI QOIDALARNI BAHOLASH MODALI
// ============================================================================
interface EvaluateExamModalProps {
  exam: PropExam | null;
  onClose: () => void;
  onEvaluated: () => void;
}

const EvaluateExamModal: React.FC<EvaluateExamModalProps> = ({ exam, onClose, onEvaluated }) => {
  const { isRendered, triggerClose, backdropClasses, cardClasses } = useModalAnimation({
    isOpen: Boolean(exam),
    onClose,
  });

  const activeExamRef = React.useRef(exam);
  if (exam) activeExamRef.current = exam;
  const currentExam = exam || activeExamRef.current;

  const [evalEquity, setEvalEquity] = useState('');
  const [evalDailyLoss, setEvalDailyLoss] = useState('0.00');
  const [loading, setLoading] = useState(false);

  if (!isRendered || !currentExam) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post(`/prop/admin/exams/${currentExam.id}/evaluate/`, {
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

      triggerClose();
      onEvaluated();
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
      <div className={`${cardClasses} relative w-full max-w-md rounded-3xl border border-white/10 bg-[#0c1427]/95 backdrop-blur-2xl p-5 sm:p-7 shadow-2xl text-white my-auto max-h-[92vh] overflow-y-auto`}>
        <div className="flex items-center justify-between pb-3 mb-2 border-b border-white/10 gap-3">
          <h3 className="text-sm sm:text-base font-black text-white font-['Unbounded',sans-serif] truncate">
            Imtihon Qoidalarini Baholash
          </h3>
          <button
            onClick={triggerClose}
            className="rounded-lg p-1.5 text-[#8fa2c6] hover:bg-white/10 hover:text-white transition cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="text-xs text-[#8fa2c6] mb-4 truncate">
          Ishtirokchi: <strong className="text-white">{currentExam.user_name}</strong> (Login: {currentExam.mt5_login})
        </p>

        {/* Rules Reminder */}
        <div className="rounded-2xl border border-white/10 bg-[#080d1a] p-4 text-xs space-y-1.5 mb-5 text-[#d6e3f8] font-mono">
          <div className="flex justify-between gap-2">
            <span className="text-[#8fa2c6] truncate">Maqsad (Target):</span>
            <strong className="text-emerald-400 font-bold whitespace-nowrap shrink-0">+9% ($10,900)</strong>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#8fa2c6] truncate">Maksimal Zarar (Max Loss):</span>
            <strong className="text-rose-400 font-bold whitespace-nowrap shrink-0">-6% ($9,400)</strong>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#8fa2c6] truncate">Kunlik Zarar (Daily Loss):</span>
            <strong className="text-amber-400 font-bold whitespace-nowrap shrink-0">-4% ($400)</strong>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
              Joriy Equity (USD):
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={evalEquity}
              onChange={(e) => setEvalEquity(e.target.value)}
              placeholder="Masalan: 10950.00 yoki 9350.00"
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-3 px-4 text-sm text-white font-mono font-bold focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#a3b8d8] mb-1 font-mono">
              Bugungi Zarar (USD) [Agar bo‘lsa]:
            </label>
            <input
              type="number"
              step="0.01"
              value={evalDailyLoss}
              onChange={(e) => setEvalDailyLoss(e.target.value)}
              placeholder="0.00"
              className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-3 px-4 text-sm text-white font-mono focus:border-cyan-500 focus:outline-none shadow-inner"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={triggerClose}
              className="w-1/2 rounded-xl border border-white/15 bg-[#080d1a] py-3 text-xs font-bold text-[#8fa2c6] hover:text-white hover:bg-white/5 transition cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-1/2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3 text-xs font-bold text-white shadow-md shadow-cyan-950/40 hover:from-cyan-400 hover:to-blue-500 transition cursor-pointer disabled:opacity-50"
            >
              {loading ? "Tekshirilmoqda..." : "Tekshirish va Qaror"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
