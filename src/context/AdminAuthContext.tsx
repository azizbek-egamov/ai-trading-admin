import React, { createContext, useContext, useState, ReactNode } from 'react';
import { api } from '../services/api';
import { AdminUser } from '../types';

interface AdminAuthContextType {
  admin: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (phone: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType>({
  admin: null,
  token: null,
  isAuthenticated: false,
  login: async () => ({ success: false }),
  logout: () => {},
});

export const AdminAuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<AdminUser | null>(() => {
    const raw = localStorage.getItem('xf_admin_user');
    return raw ? JSON.parse(raw) : null;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('xf_admin_access');
  });

  const isAuthenticated = !!(token && admin && admin.role === 'ADMIN');

  const login = async (phone: string, pass: string) => {
    try {
      let cleanPhone = phone.trim().replace(/[^\d+]/g, '');
      if (!cleanPhone.startsWith('+')) {
        if (cleanPhone.startsWith('998')) {
          cleanPhone = '+' + cleanPhone;
        } else if (cleanPhone.length === 9) {
          cleanPhone = '+998' + cleanPhone;
        } else {
          cleanPhone = '+' + cleanPhone;
        }
      }

      const res = await api.post('/users/auth/login/', {
        phone: cleanPhone,
        password: pass,
      });

      const userData: AdminUser = res.data.user;
      if (userData.role !== 'ADMIN') {
        return { success: false, error: "Kirish taqiqlangan! Bu portal faqat Xorazm Forex ma'muriyati uchun." };
      }

      const accessToken = res.data.access;
      const refreshToken = res.data.refresh;

      localStorage.setItem('xf_admin_access', accessToken);
      localStorage.setItem('xf_admin_refresh', refreshToken);
      localStorage.setItem('xf_admin_user', JSON.stringify(userData));

      setToken(accessToken);
      setAdmin(userData);

      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: err.response?.data?.detail || "Telefon raqami yoki parol noto‘g‘ri.",
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('xf_admin_access');
    localStorage.removeItem('xf_admin_refresh');
    localStorage.removeItem('xf_admin_user');
    sessionStorage.clear();
    setToken(null);
    setAdmin(null);
    window.location.href = '/login';
  };

  return (
    <AdminAuthContext.Provider value={{ admin, token, isAuthenticated, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => useContext(AdminAuthContext);
