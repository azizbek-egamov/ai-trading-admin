import React, { useState, useEffect } from 'react';
import { useAdminWebSocket } from '../context/AdminWebSocketContext';
import { api } from '../services/api';
import { P2PCardSetting } from '../types';
import {
  Menu,
  Coins,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  X
} from 'lucide-react';

interface TopbarProps {
  onOpenMobileSidebar: () => void;
  title: string;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileSidebar, title }) => {
  const { isConnected, latestAlert, clearAlert } = useAdminWebSocket();
  const [card, setCard] = useState<P2PCardSetting | null>(null);
  const [syncingCBU, setSyncingCBU] = useState(false);

  const fetchCard = () => {
    api.get('/billing/card-details/').then((res) => setCard(res.data)).catch(console.error);
  };

  useEffect(() => {
    fetchCard();
  }, []);

  const handleSyncCBU = async () => {
    setSyncingCBU(true);
    try {
      const res = await api.post('/billing/admin/card-details/sync-cbu/');
      fetchCard();
      alert(`Markaziy Bank (CBU) kursi yangilandi: ${res.data.exchange_rate_usd_uzs} UZS`);
    } catch (err: any) {
      alert("CBU kursini olishda xatolik");
    } finally {
      setSyncingCBU(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/10 bg-[#080d1a]/90 px-4 sm:px-6 lg:px-8 backdrop-blur-xl shadow-lg shadow-black/20">
      
      {/* Left side: Hamburger & Title */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1 mr-2">
        <button
          onClick={onOpenMobileSidebar}
          className="rounded-xl border border-white/10 bg-[#0c1427]/80 p-2 text-[#8fa2c6] hover:text-white hover:border-cyan-500/40 lg:hidden cursor-pointer shrink-0 transition"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="text-sm sm:text-lg lg:text-xl font-black tracking-tight text-white truncate font-['Unbounded',sans-serif]">
            {title}
          </h1>
          <span className="text-[11px] font-semibold text-[#7e95b7] hidden sm:block truncate font-mono">
            Xorazm Forex Professional Savdo & G‘azna Boshqaruvi
          </span>
        </div>
      </div>

      {/* Right side: Widgets & Alerts */}
      <div className="flex items-center gap-3 sm:gap-4">
        
        {/* CBU Exchange Rate Widget */}
        <div className="hidden md:flex items-center gap-2 rounded-xl border border-white/10 bg-[#0c1427]/80 px-3 py-1.5 text-xs shadow-inner">
          <Coins className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <div className="flex items-center gap-1.5">
            <span className="text-[#8fa2c6] font-medium">MB Kursi:</span>
            <strong className="font-mono text-white">
              {card ? Number(card.exchange_rate_usd_uzs).toLocaleString() : '12,850'} UZS
            </strong>
          </div>
          <button
            onClick={handleSyncCBU}
            disabled={syncingCBU}
            className="ml-1 text-[#8fa2c6] hover:text-amber-400 transition cursor-pointer"
            title="Markaziy Bank kursi bilan yangilash"
          >
            <RefreshCw className={`h-3 w-3 ${syncingCBU ? 'animate-spin text-amber-400' : ''}`} />
          </button>
        </div>

        {/* MT5 / WebSocket Live Status Pill */}
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0c1427]/80 px-3 py-1.5 text-xs font-semibold shadow-inner">
          <span className={`h-2 w-2 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400' : 'bg-amber-400'}`} />
          <span className="hidden sm:inline text-[#d6e3f8] font-mono text-[11px]">
            {isConnected ? 'Jonli Aloqa (Live)' : 'Ulanmoqda...'}
          </span>
        </div>
      </div>

      {/* Global WebSocket Floating Alert */}
      {latestAlert && (
        <div className="fixed top-24 right-6 z-50 max-w-md animate-fade-in shadow-2xl">
          <div className="flex items-start gap-3 rounded-2xl border border-cyan-500/30 bg-[#0e162c]/95 p-4 backdrop-blur-xl text-white shadow-2xl">
            {latestAlert.type === 'PROFIT' ? (
              <CheckCircle2 className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
            )}
            <div className="min-w-0 pr-2">
              <strong className="block text-xs font-black text-white uppercase tracking-wider font-mono">
                {latestAlert.title}
              </strong>
              <p className="text-xs text-[#8fa2c6] mt-0.5 leading-snug">
                {latestAlert.message}
              </p>
            </div>
            <button
              onClick={clearAlert}
              className="text-[#8fa2c6] hover:text-white transition shrink-0 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

    </header>
  );
};
