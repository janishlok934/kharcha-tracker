// src/utils/api.js — Centralized API client
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kharcha_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally — redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('kharcha_token');
      localStorage.removeItem('kharcha_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  signup:  (data) => api.post('/auth/signup', data),
  login:   (data) => api.post('/auth/login', data),
  me:      ()     => api.get('/auth/me'),
  profile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// ─── Expenses ─────────────────────────────────────────────────────────────────
export const expensesAPI = {
  list:       (params) => api.get('/expenses', { params }),
  create:     (data)   => api.post('/expenses', data),
  update:     (id, data) => api.put(`/expenses/${id}`, data),
  delete:     (id)     => api.delete(`/expenses/${id}`),
  summary:    (params) => api.get('/expenses/summary', { params }),
  dailyTrend: (params) => api.get('/expenses/daily-trend', { params }),
};

// ─── Income ───────────────────────────────────────────────────────────────────
export const incomeAPI = {
  list:   (params) => api.get('/income', { params }),
  create: (data)   => api.post('/income', data),
  update: (id, data) => api.put(`/income/${id}`, data),
  delete: (id)     => api.delete(`/income/${id}`),
};

// ─── Budget ───────────────────────────────────────────────────────────────────
export const budgetAPI = {
  get: (params) => api.get('/budget', { params }),
  set: (data)   => api.put('/budget', data),
};

// ─── Goals ────────────────────────────────────────────────────────────────────
export const goalsAPI = {
  list:       ()         => api.get('/goals'),
  create:     (data)     => api.post('/goals', data),
  delete:     (id)       => api.delete(`/goals/${id}`),
  contribute: (id, data) => api.post(`/goals/${id}/contribute`, data),
};

// ─── Dashboard ────────────────────────────────────────────────────────────────
export const dashboardAPI = {
  get: (params) => api.get('/dashboard', { params }),
};

// ─── Reports ──────────────────────────────────────────────────────────────────
export const reportsAPI = {
  yearly: (params) => api.get('/reports/yearly', { params }),
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
export const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency, maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (date) => {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(date));
};

export default api;
