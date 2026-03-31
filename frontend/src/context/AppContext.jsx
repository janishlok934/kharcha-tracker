// src/context/AppContext.jsx
import React, { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [theme, setTheme]           = useState(localStorage.getItem('kharcha_theme') || 'dark');
  const [currentMonth, setMonth]    = useState(new Date().getMonth() + 1);
  const [currentYear, setYear]      = useState(new Date().getFullYear());
  const [modalOpen, setModalOpen]   = useState(false);
  const [modalType, setModalType]   = useState('expense'); // 'expense' | 'income'
  const [editingItem, setEditing]   = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('kharcha_theme', next);
    document.documentElement.setAttribute('data-theme', next);
  }, [theme]);

  const openModal = useCallback((type = 'expense', item = null) => {
    setModalType(type);
    setEditing(item);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setEditing(null);
  }, []);

  const triggerRefresh = useCallback(() => setRefreshKey(k => k + 1), []);

  const prevMonth = useCallback(() => {
    setMonth(m => { if (m === 1) { setYear(y => y - 1); return 12; } return m - 1; });
  }, []);

  const nextMonth = useCallback(() => {
    setMonth(m => { if (m === 12) { setYear(y => y + 1); return 1; } return m + 1; });
  }, []);

  return (
    <AppContext.Provider value={{
      theme, toggleTheme,
      currentMonth, currentYear, prevMonth, nextMonth,
      modalOpen, modalType, editingItem, openModal, closeModal,
      refreshKey, triggerRefresh,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
};
