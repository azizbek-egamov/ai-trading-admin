import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useAdminWebSocket } from '../context/AdminWebSocketContext';
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  CreditCard,
  ArrowUpRight,
  Zap,
  Coins,
  FileText,
  LogOut,
  ShieldCheck,
  Radio,
  BookOpen,
  X
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { admin, logout } = useAdminAuth();
  const { pendingCount } = useAdminWebSocket();

  const navItems = [
    { to: '/', label: 'Dashboard & Analitika', icon: LayoutDashboard },
    { to: '/investors', label: 'Mijozlar & Nazorat (CRM)', icon: Users },
    { to: '/traders-control', label: 'Treyderlar & Poollar', icon: ShieldCheck, count: pendingCount.traders },
    { to: '/trading', label: 'Trading Desk (50/50)', icon: TrendingUp },
    { to: '/deposits', label: 'Depozitlar (Kassa)', icon: CreditCard, count: pendingCount.deposits },
    { to: '/withdrawals', label: 'Pul Yechish (Payouts)', icon: ArrowUpRight, count: pendingCount.withdrawals },
    { to: '/prop-desk', label: 'Prop Imtihon Desk', icon: Zap, count: pendingCount.props },
    { to: '/signals', label: 'Signallar (Telegram)', icon: Radio },
    { to: '/academy', label: 'Treyding Akademiyasi', icon: BookOpen },
    { to: '/currency', label: 'CBU Kursi & Karta', icon: Coins },
    { to: '/audit-ledger', label: 'Buxgalteriya (Ledger)', icon: FileText },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-[#03060f]/80 backdrop-blur-md lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-72 flex-col justify-between border-r border-white/10 bg-[#080d1a]/95 backdrop-blur-xl transition-transform duration-300 lg:static lg:translate-x-0 shadow-2xl ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex-1 overflow-y-auto">
          {/* Brand Header */}
          <div className="flex h-20 items-center justify-between border-b border-white/10 px-6 sticky top-0 bg-[#080d1a]/95 backdrop-blur-xl z-10">
            <div className="flex items-center gap-3">
              <img
                src="/images/logo-white.png"
                alt="Logo"
                className="h-10 w-10 object-contain drop-shadow-md"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-black tracking-tight text-white font-['Unbounded',sans-serif]">
                    XORAZM FOREX
                  </span>
                  <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[9px] font-black uppercase text-cyan-300 border border-cyan-500/30">
                    CRM
                  </span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#7e95b7] font-mono">
                  FinTech Back-Office
                </span>
              </div>
            </div>

            <button
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-[#8fa2c6] hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/35 shadow-lg shadow-cyan-950/40 font-black'
                        : 'text-[#8fa2c6] hover:text-white hover:bg-white/[0.05] border border-transparent'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0 text-current" />
                    <span>{item.label}</span>
                  </div>

                  {item.count !== undefined && item.count > 0 && (
                    <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-black text-slate-950 shadow-sm animate-pulse">
                      {item.count}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer Admin Profile */}
        <div className="border-t border-white/10 p-4 bg-[#080d1a]/95">
          <div className="flex items-center justify-between rounded-2xl bg-[#0c1427]/80 p-3 border border-white/10 shadow-inner">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300 font-extrabold text-sm border border-cyan-500/30">
                {admin?.full_name?.charAt(0) || 'A'}
              </div>
              <div className="min-w-0 pr-1">
                <span className="block truncate text-xs font-bold text-white">
                  {admin?.full_name || 'Administrator'}
                </span>
                <span className="block text-[10px] font-semibold text-emerald-400 font-mono">
                  {admin?.phone}
                </span>
              </div>
            </div>

            <button
              onClick={logout}
              className="rounded-lg p-2 text-[#8fa2c6] hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
              title="Chiqish"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
