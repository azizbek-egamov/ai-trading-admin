import axios from 'axios';

export const isLocalEnvironment = (): boolean => {
  if (typeof window === 'undefined') return true;
  const hostname = window.location.hostname.toLowerCase();
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '0.0.0.0' ||
    hostname.startsWith('192.168.') ||
    hostname.startsWith('10.') ||
    hostname.endsWith('.local')
  );
};

export const API_BASE_URL = isLocalEnvironment()
  ? 'http://127.0.0.1:8000/api/v1'
  : (import.meta.env.VITE_API_BASE_URL || 'https://ai.api-trading.ardentsoft.uz/api/v1');

export const getWsUrl = (token?: string | null): string => {
  const isLocal = isLocalEnvironment();
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const host = isLocal ? '127.0.0.1:8000' : 'ai.api-trading.ardentsoft.uz';
  const tokenParam = token ? `?token=${token}` : '';
  return `${protocol}//${host}/ws/trading/${tokenParam}`;
};

export const getMediaBaseUrl = (): string => {
  return isLocalEnvironment() ? 'http://127.0.0.1:8000' : 'https://ai.api-trading.ardentsoft.uz';
};

export const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('xf_admin_access');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('xf_admin_access');
      localStorage.removeItem('xf_admin_refresh');
      localStorage.removeItem('xf_admin_user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);
