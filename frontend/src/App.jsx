// src/App.jsx
import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import Income from './pages/Income';
import Budget from './pages/Budget';
import Goals from './pages/Goals';
import Reports from './pages/Reports';
import Family from './pages/Family';
import Login from './pages/Login';
import Signup from './pages/Signup';

// Protected route wrapper
const Protected = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" replace />;
};

// Apply theme to html
const ThemeApplier = () => {
  const { theme } = useApp();
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  return null;
};

const AppRoutes = () => {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login"  element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/signup" element={user ? <Navigate to="/" /> : <Signup />} />
      <Route path="/" element={<Protected><Layout /></Protected>}>
        <Route index        element={<Dashboard />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="income"   element={<Income />} />
        <Route path="budget"   element={<Budget />} />
        <Route path="goals"    element={<Goals />} />
        <Route path="reports"  element={<Reports />} />
        <Route path="family"   element={<Family />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <ThemeApplier />
          <AppRoutes />
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: 'var(--bg3)',
                color: 'var(--text)',
                border: '1px solid var(--border2)',
                borderRadius: '10px',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#22c98a', secondary: 'white' } },
              error:   { iconTheme: { primary: '#ff5c7c', secondary: 'white' } },
            }}
          />
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  );
}
