import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import { Lock, Phone, AlertCircle, ArrowRight } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAdminAuth();

  const [phone, setPhone] = useState('+998 ');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await login(phone, password);
    setLoading(false);

    if (res.success) {
      navigate('/');
    } else {
      setError(res.error || "Kirishda xatolik yuz berdi.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#060a16] p-4 relative overflow-hidden text-[#eaf2ff]">
      {/* Ambient glowing orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/3 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl animate-pulse" />
        <div className="absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl" />
      </div>

      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0c1427]/85 backdrop-blur-xl p-8 sm:p-10 shadow-2xl relative z-10">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="relative mb-3">
            <img
              src="/images/logo-white.png"
              alt="Logo"
              className="h-16 w-16 object-contain drop-shadow-md"
            />
            <span className="absolute -bottom-1 -right-2 rounded-md bg-cyan-500 px-1.5 py-0.5 text-[8px] font-black uppercase text-slate-950 shadow-sm">
              CRM
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight font-['Unbounded',sans-serif]">
            XORAZM FOREX CRM
          </h2>
          <span className="text-xs font-semibold text-[#7e95b7] mt-1 font-mono">
            Boshqaruvchi Ma'muriyat Darvozasi
          </span>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-xl bg-rose-950/40 border border-rose-500/30 p-3 text-xs text-rose-300 animate-fade-in">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#a3b8d8] mb-1.5 font-mono">
              Admin Telefon Raqami:
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-[#5d7396] pointer-events-none" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998 97 560 06 00"
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-3 pl-10 pr-4 text-sm text-white font-mono font-bold focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#a3b8d8] mb-1.5 font-mono">
              Maxfiy Parol:
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#5d7396] pointer-events-none" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/15 bg-[#080d1a] py-3 pl-10 pr-4 text-sm text-white focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 shadow-inner"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 hover:from-cyan-400 hover:to-blue-500 transition disabled:opacity-50 mt-6 flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
          >
            <span>{loading ? "Kirilmoqda..." : "CRM Boshqaruviga Kirish"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-8 text-center border-t border-white/10 pt-4">
          <span className="text-[11px] text-[#5d7396] font-mono">
            Xorazm Forex © 2026 • Maxfiy Xavfsizlik Tizimi
          </span>
        </div>

      </div>
    </div>
  );
};
