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
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-72 flex-col justify-between border-r border-slate-200 bg-white transition-transform duration-300 lg:static lg:translate-x-0 shadow-xs ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex-1 overflow-y-auto">
          {/* Brand Header */}
          <div className="flex h-20 items-center justify-between border-b border-slate-200 px-6 sticky top-0 bg-white z-10">
            <div className="flex items-center gap-3">
              <img
                src="/images/logo.png"
                alt="Logo"
                className="h-10 w-10 object-contain drop-shadow-xs"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-black tracking-tight text-slate-900">
                    XORAZM FOREX
                  </span>
                  <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[9px] font-black uppercase text-amber-800 border border-amber-200">
                    CRM
                  </span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  FinTech Back-Office
                </span>
              </div>
            </div>

            <button
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden cursor-pointer"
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
                        ? 'bg-amber-50 text-amber-900 border border-amber-200 shadow-xs font-black'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </div>

                  {item.count !== undefined && item.count > 0 && (
                    <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-black text-slate-950 animate-pulse">
                      {item.count}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer Admin Profile */}
        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3 border border-slate-200 shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800 font-black text-sm border border-amber-200">
                {admin?.full_name?.charAt(0) || 'A'}
              </div>
              <div className="min-w-0 pr-1">
                <span className="block truncate text-xs font-bold text-slate-900">
                  {admin?.full_name || 'Administrator'}
                </span>
                <span className="block text-[10px] font-semibold text-emerald-700 font-mono">
                  {admin?.phone}
                </span>
              </div>
            </div>

            <button
              onClick={logout}
              className="rounded-lg p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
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
