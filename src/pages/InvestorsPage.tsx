import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { AdminUser } from '../types';
import { useModalAnimation } from '../hooks/useModalAnimation';
import {
  Search,
  Lock,
  Unlock,
  Snowflake,
  DollarSign,
  UserCheck,
  ShieldAlert,
  FileText,
  Clock,
  Printer,
  X,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  Award
} from 'lucide-react';

export const InvestorsPage: React.FC = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'INVESTOR' | 'TRADER' | 'ADMIN'>('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDossierUser, setSelectedDossierUser] = useState<AdminUser | null>(null);

  const fetchUsers = async () => {
    try {
      const url = roleFilter === 'ALL' ? '/users/admin/users/' : `/users/admin/users/?role=${roleFilter}`;
      const res = await api.get(url);
      setUsers(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleControl = async (userId: number, action: string, extra: Record<string, any> = {}) => {
    try {
      await api.post(`/users/admin/users/${userId}/control/`, { action, ...extra });
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Xatolik yuz berdi');
    }
  };

  const handleAdjustWallet = async (u: AdminUser) => {
    const amt = window.prompt(
      `${u.full_name} hamyoniga ($${u.wallet_balance_usd || '0.00'}) korreksiya summasini kiriting (masalan: 50 yoki -20):`
    );
    if (!amt) return;
    const reason = window.prompt("Audit jurnali uchun sababini kiriting:", "Katta Admin balans korreksiyasi");
    if (!reason) return;
    await handleControl(u.id, 'adjust_wallet', { amount_usd: amt, reason });
  };

  const handleChangeRole = async (u: AdminUser, newRole: string) => {
    if (!window.confirm(`${u.full_name} rolini '${newRole}' ga o‘zgartirasizmi?`)) return;
    await handleControl(u.id, 'set_role', { role: newRole });
  };

  const filtered = users.filter((u) =>
    u.full_name.toLowerCase().includes(search.toLowerCase()) ||
    u.phone.includes(search) ||
    u.referral_code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h2 className="text-2xl font-black text-white font-['Unbounded',sans-serif]">
            Mijozlar va Treyderlar Nazorati (CRM Hub)
          </h2>
          <span className="text-xs font-semibold text-[#7e95b7] font-mono">
            Hamyon, treyderlar kesimidagi ulushlar, kvest/shartnoma profili, bloklash va rol boshqaruvi
          </span>
        </div>

        <div className="flex items-center gap-1.5 rounded-2xl border border-white/10 bg-[#080d1a] p-1 flex-wrap shadow-inner">
          {(['ALL', 'INVESTOR', 'TRADER', 'ADMIN'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                roleFilter === r ? 'bg-cyan-500 text-slate-950 font-black shadow-md shadow-cyan-500/25' : 'text-[#8fa2c6] hover:text-white'
              }`}
            >
              {r === 'ALL' ? 'Barchasi' : r}
            </button>
          ))}
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-[#5d7396]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ism, telefon yoki referal kod..."
          className="w-full rounded-2xl border border-white/15 bg-[#080d1a] py-3 pl-10 pr-4 text-xs font-bold text-white placeholder-[#5d7396] focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
        />
      </div>

      <div className="rounded-3xl border border-white/10 bg-[#0c1427]/85 backdrop-blur-xl shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="border-b border-white/10 bg-[#080d1a] uppercase tracking-wider text-[#8fa2c6] font-mono text-[11px]">
              <tr>
                <th className="py-4 px-5">Foydalanuvchi & Rol</th>
                <th className="py-4 px-5">Kvest & Kelishuv</th>
                <th className="py-4 px-5">Hamyon ($)</th>
                <th className="py-4 px-5">Treyderlardagi Taqsimot</th>
                <th className="py-4 px-5">Jami Foyda / Ref</th>
                <th className="py-4 px-5">Holat</th>
                <th className="py-4 px-5 text-right">Katta Admin Amallari</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-medium text-[#d6e3f8]">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-white/[0.04] transition">
                  {/* 1. Foydalanuvchi */}
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-2">
                      <strong className="text-white text-sm">{u.full_name}</strong>
                      <span className={`rounded px-1.5 py-0.5 text-[9px] font-black uppercase ${
                        u.role === 'ADMIN'
                          ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                          : u.role === 'TRADER'
                          ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                          : 'bg-white/10 text-white'
                      }`}>
                        {u.role}
                      </span>
                    </div>
                    <span className="block text-[11px] font-mono text-[#7e95b7]">{u.phone}</span>
                    {u.referred_by_name && (
                      <span className="block text-[10px] text-purple-400 mt-0.5 font-mono">Taklif: {u.referred_by_name}</span>
                    )}
                  </td>

                  {/* 2. Kvest & Kelishuv Dossyesi */}
                  <td className="py-4 px-5">
                    {u.is_onboarded ? (
                      <button
                        onClick={() => setSelectedDossierUser(u)}
                        className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer shadow-inner"
                        title="Investor shartnoma profilini ko'rish"
                      >
                        <FileText className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Dossye (${u.investment_plan_usd ? Number(u.investment_plan_usd).toLocaleString() : '0'})</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] text-[#5d7396] font-bold px-2 py-1 rounded-lg bg-[#080d1a] border border-white/10">
                        <Clock className="h-3 w-3" /> Kutilmoqda
                      </span>
                    )}
                  </td>

                  {/* 3. Hamyon */}
                  <td className="py-4 px-5 font-mono">
                    <strong className="text-amber-400 text-sm font-black block">
                      ${u.wallet_balance_usd || '0.00'}
                    </strong>
                    <span className="text-[10px] text-[#7e95b7]">{u.xp_points} XP</span>
                  </td>

                  {/* 4. Taqsimot */}
                  <td className="py-4 px-5">
                    {u.positions && u.positions.length > 0 ? (
                      <div className="space-y-1">
                        {u.positions.map((pos) => (
                          <div key={pos.id} className="flex items-center justify-between gap-2 rounded-lg bg-[#080d1a] border border-white/10 px-2.5 py-1 text-[11px]">
                            <span className="text-[#8fa2c6] truncate max-w-[140px]">{pos.pool_name}</span>
                            <strong className="text-emerald-400 font-mono">${pos.current_value_usd}</strong>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[#5d7396]">Ajratma yo‘q</span>
                    )}
                  </td>

                  {/* 5. Jami Foyda / Ref */}
                  <td className="py-4 px-5 font-mono">
                    <strong className="text-emerald-400 block">+${u.total_profit_earned_usd || '0.00'}</strong>
                    <span className="text-[11px] text-purple-400">Ref: +${u.referral_earnings_usd || '0.00'}</span>
                  </td>

                  {/* 6. Holat */}
                  <td className="py-4 px-5 space-y-1">
                    {u.is_active === false ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 text-[10px] font-black text-rose-300">
                        <ShieldAlert className="h-3 w-3" /> BLOKLANGAN
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-black text-emerald-300">
                        <UserCheck className="h-3 w-3" /> FAOL
                      </span>
                    )}
                    {u.is_withdrawal_frozen && (
                      <span className="block text-[10px] font-bold text-amber-300 font-mono">❄️ Chiqim muzlatilgan</span>
                    )}
                  </td>

                  {/* 7. Katta Admin Amallari */}
                  <td className="py-4 px-5 text-right">
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleAdjustWallet(u)}
                        className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/25 cursor-pointer shadow-inner transition"
                        title="Hamyonga korreksiya"
                      >
                        <DollarSign className="h-3 w-3 inline mr-0.5" />
                        Balans
                      </button>

                      <button
                        onClick={() => handleControl(u.id, 'toggle_withdrawal_freeze')}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer transition ${
                          u.is_withdrawal_frozen
                            ? 'border-amber-500/30 bg-amber-500/20 text-amber-300'
                            : 'border-white/15 bg-[#080d1a] text-[#8fa2c6] hover:text-white hover:bg-white/5'
                        }`}
                        title="Pul yechishni muzlatish/ochish"
                      >
                        <Snowflake className="h-3 w-3 inline mr-0.5" />
                        {u.is_withdrawal_frozen ? 'Yechishni ochish' : 'Muzlatish'}
                      </button>

                      <button
                        onClick={() => handleControl(u.id, 'toggle_active')}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer transition ${
                          u.is_active === false
                            ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                            : 'border-rose-500/30 bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {u.is_active === false ? (
                          <><Unlock className="h-3 w-3 inline mr-0.5" /> Ochish</>
                        ) : (
                          <><Lock className="h-3 w-3 inline mr-0.5" /> Bloklash</>
                        )}
                      </button>

                      {u.role !== 'ADMIN' && (
                        <select
                          value={u.role}
                          onChange={(e) => handleChangeRole(u, e.target.value)}
                          className="rounded-lg border border-white/15 bg-[#080d1a] px-2 py-1 text-[11px] font-bold text-white cursor-pointer shadow-inner"
                        >
                          <option value="INVESTOR" className="bg-[#080d1a] text-white">INVESTOR</option>
                          <option value="TRADER" className="bg-[#080d1a] text-white">TRADER</option>
                        </select>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#7e95b7] font-mono">
                    Foydalanuvchilar topilmadi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================== */}
      {/* INVESTOR ELEKTRON KELISHUVI VA KVEST DOSSYE MODALI              */}
      {/* ============================================================== */}
      <InvestorDossierModal
        user={selectedDossierUser}
        onClose={() => setSelectedDossierUser(null)}
      />

    </div>
  );
};

// ============================================================================
// SILLIQ ANIMATSIYALI INVESTOR DOSSYE MODALI
// ============================================================================
interface InvestorDossierModalProps {
  user: AdminUser | null;
  onClose: () => void;
}

const InvestorDossierModal: React.FC<InvestorDossierModalProps> = ({ user, onClose }) => {
  const { isRendered, triggerClose, backdropClasses, cardClasses } = useModalAnimation({
    isOpen: Boolean(user),
    onClose,
  });

  const activeUserRef = React.useRef(user);
  if (user) activeUserRef.current = user;
  const currentUser = user || activeUserRef.current;

  if (!isRendered || !currentUser) return null;

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) triggerClose(); }}
      className={backdropClasses}
    >
      <div className={`${cardClasses} relative w-full max-w-2xl rounded-3xl border border-white/10 bg-[#0c1427]/95 backdrop-blur-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col text-white my-auto`}>
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 bg-[#080d1a] shrink-0">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-black text-white font-['Unbounded',sans-serif]">
                Investor Kelishuvi & Kvest Dossyesi
              </h3>
              <span className="text-xs text-[#7e95b7] font-medium font-mono">
                ID #{currentUser.id} — {currentUser.full_name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl border border-white/15 bg-[#080d1a] px-3 py-1.5 text-xs font-bold text-[#d6e3f8] hover:text-white hover:bg-white/5 flex items-center gap-1.5 shadow-inner cursor-pointer"
              title="Shartnoma varaqasini chop etish"
            >
              <Printer className="h-3.5 w-3.5 text-[#8fa2c6]" />
              <span>Chop etish</span>
            </button>
            <button
              onClick={triggerClose}
              className="rounded-full p-2 text-[#8fa2c6] hover:bg-white/10 hover:text-white transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Dossier Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          
          {/* Profile Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-white/10 bg-[#080d1a] p-3 shadow-inner">
              <span className="text-[10px] font-bold uppercase text-[#7e95b7] block font-mono">F.I.Sh</span>
              <strong className="text-sm font-black text-white block truncate">{currentUser.full_name}</strong>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#080d1a] p-3 shadow-inner">
              <span className="text-[10px] font-bold uppercase text-[#7e95b7] block font-mono">Telefon</span>
              <strong className="text-sm font-mono font-bold text-white block">{currentUser.phone}</strong>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#080d1a] p-3 shadow-inner">
              <span className="text-[10px] font-bold uppercase text-[#7e95b7] block font-mono">Referal Kodi</span>
              <strong className="text-sm font-mono font-bold text-purple-400 block">{currentUser.referral_code}</strong>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#080d1a] p-3 shadow-inner">
              <span className="text-[10px] font-bold uppercase text-[#7e95b7] block font-mono">Taklif Qilgan</span>
              <strong className="text-sm font-bold text-[#cbd5e1] block truncate">{currentUser.referred_by_name || 'To‘g‘ridan-to‘g‘ri'}</strong>
            </div>
          </div>

          {/* Onboarding Questionnaire Card */}
          <div className="rounded-3xl border border-cyan-500/30 bg-cyan-950/20 backdrop-blur-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan-400" />
                <span className="text-xs font-black uppercase text-cyan-300 tracking-wider font-mono">
                  Onboarding Kvest Natijalari (Dossye)
                </span>
              </div>
              <span className="rounded-full bg-cyan-500/15 border border-cyan-500/30 px-2.5 py-0.5 text-[10px] font-black text-cyan-300 font-mono">
                ✓ Tasdiqlangan Kvest
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#080d1a] p-3 border border-white/10 shadow-inner">
                <span className="text-[10px] uppercase font-bold text-[#7e95b7] block font-mono">Kvest Maqsadi:</span>
                <strong className="text-sm font-black text-white">{currentUser.onboarding_goal || 'INVESTOR'}</strong>
              </div>

              <div className="rounded-xl bg-[#080d1a] p-3 border border-white/10 shadow-inner">
                <span className="text-[10px] uppercase font-bold text-[#7e95b7] block font-mono">Rejalashtirilgan Summa:</span>
                <strong className="text-base font-black text-emerald-400 font-mono">
                  ${currentUser.investment_plan_usd ? Number(currentUser.investment_plan_usd).toLocaleString() : '0.00'}
                </strong>
              </div>

              <div className="rounded-xl bg-[#080d1a] p-3 border border-white/10 shadow-inner">
                <span className="text-[10px] uppercase font-bold text-[#7e95b7] block font-mono">Strategiya:</span>
                <strong className="text-sm font-black text-white">{currentUser.investment_strategy || 'MULTI'}</strong>
              </div>

              <div className="rounded-xl bg-[#080d1a] p-3 border border-white/10 shadow-inner">
                <span className="text-[10px] uppercase font-bold text-[#7e95b7] block font-mono">Risk Darajasi:</span>
                <strong className="text-sm font-black text-white">{currentUser.risk_tolerance || 'BALANCED'}</strong>
              </div>

              <div className="rounded-xl bg-[#080d1a] p-3 border border-white/10 shadow-inner">
                <span className="text-[10px] uppercase font-bold text-[#7e95b7] block font-mono">Tajriba Darajasi:</span>
                <strong className="text-sm font-black text-white">{currentUser.experience_level || 'INTERMEDIATE'}</strong>
              </div>

              <div className="rounded-xl bg-[#080d1a] p-3 border border-white/10 shadow-inner">
                <span className="text-[10px] uppercase font-bold text-[#7e95b7] block font-mono">Kvest Topshirilgan Sana:</span>
                <strong className="text-xs font-mono font-bold text-white">
                  {currentUser.onboarded_at
                    ? new Date(currentUser.onboarded_at).toLocaleString('uz-UZ')
                    : 'Mavjav emas'}
                </strong>
              </div>
            </div>

            {/* Structured JSON Answers */}
            {currentUser.onboarding_answers && Object.keys(currentUser.onboarding_answers).length > 0 && (
              <div className="rounded-2xl border border-white/10 bg-[#080d1a] p-4 space-y-2">
                <span className="text-[10px] font-black uppercase text-[#7e95b7] block tracking-wider font-mono">
                  To‘liq So‘rovnoma Qaydnomasi (Kelishuv Asosi):
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {Object.entries(currentUser.onboarding_answers).map(([k, v]) => (
                    <div key={k} className="p-2 rounded-lg bg-[#0c1427] border border-white/10">
                      <span className="text-[10px] uppercase font-bold text-[#7e95b7] block font-mono">{k}:</span>
                      <span className="font-mono font-bold text-cyan-300">{typeof v === 'object' ? JSON.stringify(v) : String(v)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Financial Status Summary */}
          <div className="rounded-2xl border border-white/10 bg-[#080d1a] p-4 space-y-2">
            <span className="text-[10px] font-black uppercase text-[#7e95b7] block tracking-wider font-mono">
              Moliyaviy Ko‘rsatkichlar:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="bg-[#0c1427] p-3 rounded-xl border border-white/10">
                <span className="text-[10px] text-[#7e95b7] block font-bold uppercase font-mono">Hamyon</span>
                <strong className="text-base font-black font-mono text-amber-400">${currentUser.wallet_balance_usd || '0.00'}</strong>
              </div>
              <div className="bg-[#0c1427] p-3 rounded-xl border border-white/10">
                <span className="text-[10px] text-[#7e95b7] block font-bold uppercase font-mono">Jami Depozit</span>
                <strong className="text-base font-black font-mono text-white">${currentUser.total_deposited_usd || '0.00'}</strong>
              </div>
              <div className="bg-[#0c1427] p-3 rounded-xl border border-white/10">
                <span className="text-[10px] text-[#7e95b7] block font-bold uppercase font-mono">Sof Foyda</span>
                <strong className="text-base font-black font-mono text-emerald-400">+${currentUser.total_profit_earned_usd || '0.00'}</strong>
              </div>
              <div className="bg-[#0c1427] p-3 rounded-xl border border-white/10">
                <span className="text-[10px] text-[#7e95b7] block font-bold uppercase font-mono">XP Ball</span>
                <strong className="text-base font-black font-mono text-cyan-400">{currentUser.xp_points || 0} XP</strong>
              </div>
            </div>
          </div>

          {/* Legal Disclaimer */}
          <div className="rounded-2xl border border-white/10 bg-[#080d1a] p-4 text-[11px] text-[#8fa2c6] space-y-1 font-mono">
            <strong className="text-white block font-bold">Yuridik Oferta va Kelishuv Qaydnomasi:</strong>
            <p>
              Ushbu ma'lumotlar foydalanuvchi tomonidan ro‘yxatdan o‘tish va kvest topshirish jarayonida ixtiyoriy ravishda kiritilgan bo‘lib, kelgusida tuziladigan shaxsiy investitsiya shartnomasi va daromad taqsimoti ofertasi uchun rasmiy asos hisoblanadi.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};
