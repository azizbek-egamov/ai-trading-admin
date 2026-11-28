import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAdminAuth } from './AdminAuthContext';
import { api } from '../services/api';

interface WebSocketAlert {
  title: string;
  message: string;
  type: 'INFO' | 'PROFIT' | 'DEPOSIT' | 'WITHDRAW' | 'PROP';
}

interface AdminWebSocketContextType {
  isConnected: boolean;
  latestAlert: WebSocketAlert | null;
  pendingCount: {
    deposits: number;
    withdrawals: number;
    props: number;
    traders: number;
  };
  incrementPending: (type: 'deposits' | 'withdrawals' | 'props' | 'traders') => void;
  decrementPending: (type: 'deposits' | 'withdrawals' | 'props' | 'traders') => void;
  clearAlert: () => void;
}

const AdminWebSocketContext = createContext<AdminWebSocketContextType>({
  isConnected: false,
  latestAlert: null,
  pendingCount: { deposits: 0, withdrawals: 0, props: 0, traders: 0 },
  incrementPending: () => {},
  decrementPending: () => {},
  clearAlert: () => {},
});

export const AdminWebSocketProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { token, isAuthenticated } = useAdminAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [latestAlert, setLatestAlert] = useState<WebSocketAlert | null>(null);
  const [pendingCount, setPendingCount] = useState({
    deposits: 0,
    withdrawals: 0,
    props: 0,
    traders: 0,
  });

  const incrementPending = (type: 'deposits' | 'withdrawals' | 'props' | 'traders') => {
    setPendingCount((prev) => ({ ...prev, [type]: prev[type] + 1 }));
  };

  const decrementPending = (type: 'deposits' | 'withdrawals' | 'props' | 'traders') => {
    setPendingCount((prev) => ({ ...prev, [type]: Math.max(0, prev[type] - 1) }));
  };

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    // Initial pending badge counts
    Promise.all([
      api.get('/billing/admin/deposits/?status=PENDING').catch(() => ({ data: [] })),
      api.get('/billing/admin/withdrawals/?status=PENDING').catch(() => ({ data: [] })),
      api.get('/prop/admin/exams/?status=PENDING_PAYMENT_APPROVAL').catch(() => ({ data: [] })),
      api.get('/invest/admin/pools/').catch(() => ({ data: [] })),
    ]).then(([dRes, wRes, pRes, poolRes]) => {
      setPendingCount({
        deposits: dRes.data.length || 0,
        withdrawals: wRes.data.length || 0,
        props: pRes.data.length || 0,
        traders: (poolRes.data || []).filter((p: any) => p.status === 'PENDING_APPROVAL').length,
      });
    });

    let ws: WebSocket | null = null;
    let reconnectTimeout: any = null;
    let isUnmounted = false;

    const connect = () => {
      const wsUrl = `ws://127.0.0.1:8000/ws/trading/?token=${token}`;
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const evtName = data.event || data.type;
          const payload = data.payload || data;

          if (evtName === 'new_deposit_request') {
            incrementPending('deposits');
            setLatestAlert({
              title: "Yangi P2P Depozit Cheki!",
              message: payload.message || "Yangi depozit tekshiruv uchun kutmoqda.",
              type: 'DEPOSIT'
            });
          } else if (evtName === 'new_withdrawal_request') {
            incrementPending('withdrawals');
            setLatestAlert({
              title: "Pul Yechish So‘rovi!",
              message: payload.message || "Yangi pul yechish arizasi tushdi.",
              type: 'WITHDRAW'
            });
          } else if (evtName === 'new_prop_exam_application') {
            incrementPending('props');
            setLatestAlert({
              title: "100 000 so‘mlik Prop Imtihon!",
              message: payload.message || "Yangi saralash arizasi keldi.",
              type: 'PROP'
            });
          } else if (evtName === 'new_trader_pool_pending') {
            incrementPending('traders');
            setLatestAlert({
              title: "Yangi Sertifikatlangan Treyder!",
              message: payload.message || "Yangi treyder pool admin tasdig‘ini kutmoqda.",
              type: 'INFO'
            });
          }
        } catch (e) {
          console.error("WS Parse error", e);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        if (!isUnmounted) {
          reconnectTimeout = setTimeout(connect, 3000);
        }
      };
    };

    connect();

    return () => {
      isUnmounted = true;
      if (ws) ws.close();
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
    };
  }, [token, isAuthenticated]);

  return (
    <AdminWebSocketContext.Provider
      value={{
        isConnected,
        latestAlert,
        pendingCount,
        incrementPending,
        decrementPending,
        clearAlert: () => setLatestAlert(null),
      }}
    >
      {children}
    </AdminWebSocketContext.Provider>
  );
};

export const useAdminWebSocket = () => useContext(AdminWebSocketContext);
