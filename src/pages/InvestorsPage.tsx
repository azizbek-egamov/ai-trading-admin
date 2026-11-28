import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { AdminUser } from '../types';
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-2xl font-black text-slate-900">
            Mijozlar va Treyderlar Nazorati (CRM Hub)
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            Hamyon, treyderlar kesimidagi ulushlar, kvest/shartnoma profili, bloklash va rol boshqaruvi
          </span>
        </div>

        <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-100 p-1 flex-wrap">
          {(['ALL', 'INVESTOR', 'TRADER', 'ADMIN'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                roleFilter === r ? 'bg-amber-500 text-slate-950 font-black shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {r === 'ALL' ? 'Barchasi' : r}
            </button>
          ))}
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ism, telefon yoki referal kod..."
          className="w-full rounded-2xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-xs font-bold text-slate-900 placeholder-slate-400 focus:border-amber-500 focus:outline-none shadow-xs"
        />
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="border-b border-slate-200 bg-slate-50 uppercase tracking-wider text-slate-500 font-bold">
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
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 transition">
                  {/* 1. Foydalanuvchi */}
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-2">
                      <strong className="text-slate-900 text-sm">{u.full_name}</strong>
                      <span className={`rounded px-1.5 py-0.5 text-[9px] font-black uppercase ${
                        u.role === 'ADMIN'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : u.role === 'TRADER'
                          ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {u.role}
                      </span>
                    </div>
                    <span className="block text-[11px] font-mono text-slate-500">{u.phone}</span>
                    {u.referred_by_name && (
                      <span className="block text-[10px] text-purple-700 mt-0.5">Taklif: {u.referred_by_name}</span>
                    )}
                  </td>

                  {/* 2. Kvest & Kelishuv Dossyesi */}
                  <td className="py-4 px-5">
                    {u.is_onboarded ? (
                      <button
                        onClick={() => setSelectedDossierUser(u)}
                        className="flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 transition cursor-pointer shadow-2xs"
                        title="Investor shartnoma profilini ko'rish"
                      >
                        <FileText className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Dossye (${u.investment_plan_usd ? Number(u.investment_plan_usd).toLocaleString() : '0'})</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-bold px-2 py-1 rounded-lg bg-slate-100 border border-slate-200">
                        <Clock className="h-3 w-3" /> Kutilmoqda
                      </span>
                    )}
                  </td>

                  {/* 3. Hamyon */}
                  <td className="py-4 px-5 font-mono">
                    <strong className="text-amber-800 text-sm font-black block">
                      ${u.wallet_balance_usd || '0.00'}
                    </strong>
                    <span className="text-[10px] text-slate-500">{u.xp_points} XP</span>
                  </td>

                  {/* 4. Taqsimot */}
                  <td className="py-4 px-5">
                    {u.positions && u.positions.length > 0 ? (
                      <div className="space-y-1">
                        {u.positions.map((pos) => (
                          <div key={pos.id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1 text-[11px]">
                            <span className="text-slate-700 truncate max-w-[140px]">{pos.pool_name}</span>
                            <strong className="text-emerald-700 font-mono">${pos.current_value_usd}</strong>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400">Ajratma yo‘q</span>
                    )}
                  </td>

                  {/* 5. Jami Foyda / Ref */}
                  <td className="py-4 px-5 font-mono">
                    <strong className="text-emerald-700 block">+${u.total_profit_earned_usd || '0.00'}</strong>
                    <span className="text-[11px] text-purple-700">Ref: +${u.referral_earnings_usd || '0.00'}</span>
                  </td>

                  {/* 6. Holat */}
                  <td className="py-4 px-5 space-y-1">
                    {u.is_active === false ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-black text-rose-700">
                        <ShieldAlert className="h-3 w-3" /> BLOKLANGAN
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-black text-emerald-800">
                        <UserCheck className="h-3 w-3" /> FAOL
                      </span>
                    )}
                    {u.is_withdrawal_frozen && (
                      <span className="block text-[10px] font-bold text-amber-800">❄️ Chiqim muzlatilgan</span>
                    )}
                  </td>

                  {/* 7. Katta Admin Amallari */}
                  <td className="py-4 px-5 text-right">
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleAdjustWallet(u)}
                        className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer shadow-2xs"
                        title="Hamyonga korreksiya"
                      >
                        <DollarSign className="h-3 w-3 inline mr-0.5" />
                        Balans
                      </button>

                      <button
                        onClick={() => handleControl(u.id, 'toggle_withdrawal_freeze')}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer shadow-2xs ${
                          u.is_withdrawal_frozen
                            ? 'border-amber-300 bg-amber-50 text-amber-900'
                            : 'border-slate-300 bg-white text-slate-700 hover:text-amber-800 hover:bg-slate-50'
                        }`}
                        title="Pul yechishni muzlatish/ochish"
                      >
                        <Snowflake className="h-3 w-3 inline mr-0.5" />
                        {u.is_withdrawal_frozen ? 'Yechishni ochish' : 'Muzlatish'}
                      </button>

                      <button
                        onClick={() => handleControl(u.id, 'toggle_active')}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer shadow-2xs ${
                          u.is_active === false
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : 'border-rose-200 bg-rose-50 text-rose-700'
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
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 cursor-pointer shadow-2xs"
                        >
                          <option value="INVESTOR">INVESTOR</option>
                          <option value="TRADER">TRADER</option>
                        </select>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-bold">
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
      {selectedDossierUser && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedDossierUser(null); }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
        >
          <div className="relative w-full max-w-2xl rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 bg-slate-50 shrink-0">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-200">
                  <FileText className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    Investor Kelishuvi & Kvest Dossyesi
                  </h3>
                  <span className="text-xs text-slate-500 font-medium font-mono">
                    ID #{selectedDossierUser.id} — {selectedDossierUser.full_name}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  title="Shartnoma varaqasini chop etish"
                >
                  <Printer className="h-3.5 w-3.5 text-slate-600" />
                  <span>Chop etish</span>
                </button>
                <button
                  onClick={() => setSelectedDossierUser(null)}
                  className="rounded-full p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Dossier Body */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              
              {/* Profile Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">F.I.Sh</span>
                  <strong className="text-sm font-black text-slate-900 block truncate">{selectedDossierUser.full_name}</strong>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Telefon</span>
                  <strong className="text-sm font-mono font-bold text-slate-900 block">{selectedDossierUser.phone}</strong>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Referal Kodi</span>
                  <strong className="text-sm font-mono font-bold text-purple-700 block">{selectedDossierUser.referral_code}</strong>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Taklif Qilgan</span>
                  <strong className="text-sm font-bold text-slate-700 block truncate">{selectedDossierUser.referred_by_name || 'To‘g‘ridan-to‘g‘ri'}</strong>
                </div>
              </div>

              {/* Onboarding Questionnaire Card */}
              <div className="rounded-3xl border border-emerald-200 bg-emerald-50/40 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-emerald-200/60 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-emerald-700" />
                    <span className="text-xs font-black uppercase text-emerald-900 tracking-wider">
                      Onboarding Kvest Natijalari (Dossye)
                    </span>
                  </div>
                  <span className="rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-[10px] font-black text-emerald-800">
                    ✓ Tasdiqlangan Kvest
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-white p-3 border border-emerald-100 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Kvest Maqsadi:</span>
                    <strong className="text-sm font-black text-slate-900">{selectedDossierUser.onboarding_goal || 'INVESTOR'}</strong>
                  </div>

                  <div className="rounded-xl bg-white p-3 border border-emerald-100 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Rejalashtirilgan Summa:</span>
                    <strong className="text-base font-black text-emerald-700 font-mono">
                      ${selectedDossierUser.investment_plan_usd ? Number(selectedDossierUser.investment_plan_usd).toLocaleString() : '0.00'}
                    </strong>
                  </div>

                  <div className="rounded-xl bg-white p-3 border border-emerald-100 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Strategiya:</span>
                    <strong className="text-sm font-black text-slate-900">{selectedDossierUser.investment_strategy || 'MULTI'}</strong>
                  </div>

                  <div className="rounded-xl bg-white p-3 border border-emerald-100 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Risk Darajasi:</span>
                    <strong className="text-sm font-black text-slate-900">{selectedDossierUser.risk_tolerance || 'BALANCED'}</strong>
                  </div>

                  <div className="rounded-xl bg-white p-3 border border-emerald-100 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Tajriba Darajasi:</span>
                    <strong className="text-sm font-black text-slate-900">{selectedDossierUser.experience_level || 'INTERMEDIATE'}</strong>
                  </div>

                  <div className="rounded-xl bg-white p-3 border border-emerald-100 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Kvest Topshirilgan Sana:</span>
                    <strong className="text-xs font-mono font-bold text-slate-900">
                      {selectedDossierUser.onboarded_at
                        ? new Date(selectedDossierUser.onboarded_at).toLocaleString('uz-UZ')
                        : 'Mavjud emas'}
                    </strong>
                  </div>
                </div>

                {/* Structured JSON Answers */}
                {selectedDossierUser.onboarding_answers && Object.keys(selectedDossierUser.onboarding_answers).length > 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                    <span className="text-[10px] font-black uppercase text-slate-500 block tracking-wider">
                      To‘liq So‘rovnoma Qaydnomasi (Kelishuv Asosi):
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {Object.entries(selectedDossierUser.onboarding_answers).map(([k, v]) => (
                        <div key={k} className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">{k}:</span>
                          <span className="font-mono font-bold text-slate-800">{typeof v === 'object' ? JSON.stringify(v) : String(v)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Financial Status Summary */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <span className="text-[10px] font-black uppercase text-slate-500 block tracking-wider">
                  Moliyaviy Ko‘rsatkichlar:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 block font-bold uppercase">Hamyon</span>
                    <strong className="text-base font-black font-mono text-amber-700">${selectedDossierUser.wallet_balance_usd || '0.00'}</strong>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 block font-bold uppercase">Jami Depozit</span>
                    <strong className="text-base font-black font-mono text-slate-900">${selectedDossierUser.total_deposited_usd || '0.00'}</strong>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 block font-bold uppercase">Sof Foyda</span>
                    <strong className="text-base font-black font-mono text-emerald-700">+${selectedDossierUser.total_profit_earned_usd || '0.00'}</strong>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 block font-bold uppercase">XP Ball</span>
                    <strong className="text-base font-black font-mono text-amber-600">{selectedDossierUser.xp_points || 0} XP</strong>
                  </div>
                </div>
              </div>

              {/* Legal Disclaimer */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-[11px] text-slate-600 space-y-1">
                <strong className="text-slate-900 block font-bold">Yuridik Oferta va Kelishuv Qaydnomasi:</strong>
                <p>
                  Ushbu ma'lumotlar foydalanuvchi tomonidan ro‘yxatdan o‘tish va kvest topshirish jarayonida ixtiyoriy ravishda kiritilgan bo‘lib, kelgusida tuziladigan shaxsiy investitsiya shartnomasi va daromad taqsimoti ofertasi uchun rasmiy asos hisoblanadi.
                </p>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};
