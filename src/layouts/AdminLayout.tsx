import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';

export const AdminLayout: React.FC = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const location = useLocation();

  // Sahifa nomini yo'lga qarab aniqlash
  const getPageTitle = (path: string) => {
    switch (path) {
      case '/': return 'Dashboard & Umumiy Analitika';
      case '/investors': return 'Investorlar Boshqaruvi (CRM)';
      case '/traders-control': return 'Treyderlar & Poollar Nazorati';
      case '/trading': return 'Trading Desk & 50/50 Taqsimot';
      case '/deposits': return 'Depozitlar va P2P Cheklar';
      case '/withdrawals': return 'Pul Yechish va Chiqimlar';
      case '/prop-desk': return 'Prop-Trading Saralash Markazi';
      case '/currency': return 'Valyuta Kursi va Rekvizitlar';
      case '/audit-ledger': return 'Buxgalteriya va Tranzaksiya Jurnali';
      case '/signals': return 'Signallar Boshqaruvi & Telegram Integratsiyasi';
      case '/academy': return 'Treyding Akademiyasi & Darsliklar';
      default: return 'Xorazm Forex Boshqaruv Markazi';
    }
  };

  return (
    <div className="flex min-h-screen bg-[#060a16] text-[#eaf2ff] selection:bg-cyan-500/30 selection:text-white relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl animate-pulse" />
        <div className="absolute top-1/2 -right-32 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl" />
        <div className="absolute -bottom-20 left-10 h-80 w-80 rounded-full bg-amber-500/5 blur-3xl" />
      </div>

      {/* 1. Chap Tomon Sidebar */}
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* 2. O'ng Tomon Asosiy Maydon */}
      <div className="flex flex-1 flex-col min-w-0 relative z-10">
        
        {/* Topbar */}
        <Topbar
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          title={getPageTitle(location.pathname)}
        />

        {/* Content Outlet with smooth transition */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto page-enter" key={location.pathname}>
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>

    </div>
  );
};
