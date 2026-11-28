import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { AdminWebSocketProvider } from './context/AdminWebSocketContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminLayout } from './layouts/AdminLayout';

import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { DepositsPage } from './pages/DepositsPage';
import { WithdrawalsPage } from './pages/WithdrawalsPage';
import { TradingDeskPage } from './pages/TradingDeskPage';
import { PropDeskPage } from './pages/PropDeskPage';
import { InvestorsPage } from './pages/InvestorsPage';
import { TradersControlPage } from './pages/TradersControlPage';
import { CurrencyPage } from './pages/CurrencyPage';
import { AuditLedgerPage } from './pages/AuditLedgerPage';
import { SignalsPage } from './pages/SignalsPage';
import { AcademyPage } from './pages/AcademyPage';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <AdminWebSocketProvider>
          <Routes>
            {/* Public route */}
            <Route path="/login" element={<LoginPage />} />

            {/* Protected CRM Back-Office routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="deposits" element={<DepositsPage />} />
              <Route path="withdrawals" element={<WithdrawalsPage />} />
              <Route path="trading" element={<TradingDeskPage />} />
              <Route path="prop-desk" element={<PropDeskPage />} />
              <Route path="investors" element={<InvestorsPage />} />
              <Route path="traders-control" element={<TradersControlPage />} />
              <Route path="currency" element={<CurrencyPage />} />
              <Route path="audit-ledger" element={<AuditLedgerPage />} />
              <Route path="signals" element={<SignalsPage />} />
              <Route path="academy" element={<AcademyPage />} />
            </Route>

            {/* Fallback to Dashboard */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AdminWebSocketProvider>
      </AdminAuthProvider>
    </BrowserRouter>
  );
};

export default App;
