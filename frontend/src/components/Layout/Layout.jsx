// src/components/Layout/Layout.jsx  (final version)
import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, CreditCard, TrendingUp, Target, PieChart,
  FileText, Users, Sun, Moon, Plus, Menu, X,
  ChevronLeft, ChevronRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import NotificationPanel from './NotificationPanel';
import ProfilePanel from './ProfilePanel';
import AddTransactionModal from '../Expenses/AddTransactionModal';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const NAV = [
  { to:'/',         icon:LayoutDashboard, label:'Dashboard' },
  { to:'/expenses', icon:CreditCard,      label:'Expenses' },
  { to:'/income',   icon:TrendingUp,      label:'Income' },
  { to:'/budget',   icon:PieChart,        label:'Budget', badge:2 },
  { to:'/goals',    icon:Target,          label:'Goals' },
  { to:'/reports',  icon:FileText,        label:'Reports' },
  { to:'/family',   icon:Users,           label:'Family' },
];

function SidebarContent({ onClose }) {
  return (
    <>
      <div className="logo">
        <div className="logo-icon"><span style={{ fontSize:18, fontWeight:800, color:'white' }}>₹</span></div>
        <span className="logo-text">Khar<span>cha</span></span>
        {onClose && (
          <button className="icon-btn" onClick={onClose} style={{ marginLeft:'auto' }}>
            <X size={16} />
          </button>
        )}
      </div>
      <nav className="nav-section">
        <div className="nav-label">Main</div>
        {NAV.map(({ to, icon:Icon, label, badge }) => (
          <NavLink key={to} to={to} end={to==='/'} onClick={onClose}
            className={({ isActive }) => `nav-item${isActive?' active':''}`}>
            <Icon size={16} />
            {label}
            {badge && <span className="nav-badge">{badge}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <ProfilePanel />
      </div>
    </>
  );
}

export default function Layout() {
  const { theme, toggleTheme, currentMonth, currentYear, prevMonth, nextMonth, openModal, modalOpen } = useApp();
  const [sidebarOpen, setSidebar] = useState(false);

  return (
    <div className="app-shell">
      {/* Mobile overlay + drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:55, backdropFilter:'blur(2px)' }}
              onClick={() => setSidebar(false)} />
            <motion.aside className="sidebar" style={{ position:'fixed', zIndex:60, display:'flex' }}
              initial={{ x:-260 }} animate={{ x:0 }} exit={{ x:-260 }}
              transition={{ type:'spring', stiffness:320, damping:30 }}>
              <SidebarContent onClose={() => setSidebar(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <aside className="sidebar" style={{ display:'flex' }}>
        <SidebarContent />
      </aside>

      {/* Main content */}
      <div className="main">
        <header className="topbar">
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <button className="icon-btn mobile-menu" onClick={() => setSidebar(true)}><Menu size={18} /></button>
            <div className="month-nav">
              <button className="month-btn" onClick={prevMonth}><ChevronLeft size={14} /></button>
              <span className="month-label">{MONTHS[currentMonth - 1]} {currentYear}</span>
              <button className="month-btn" onClick={nextMonth}><ChevronRight size={14} /></button>
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <NotificationPanel />
            <button className="icon-btn" onClick={toggleTheme}>{theme==='dark'?<Sun size={16}/>:<Moon size={16}/>}</button>
            <button className="btn btn-primary" onClick={() => openModal('expense')}><Plus size={14}/> Add Expense</button>
          </div>
        </header>

        <motion.div key={window.location.pathname} className="page-content"
          initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.18 }}>
          <Outlet />
        </motion.div>
      </div>

      {/* Mobile bottom nav */}
      <nav className="bottom-nav">
        {NAV.slice(0,5).map(({ to, icon:Icon, label }) => (
          <NavLink key={to} to={to} end={to==='/'} className={({ isActive }) => `bn-item${isActive?' active':''}`}>
            <Icon size={20}/><span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* FAB */}
      <motion.button className="fab" onClick={() => openModal('expense')} whileHover={{ scale:1.08 }} whileTap={{ scale:0.94 }}>
        <Plus size={22} color="white"/>
      </motion.button>

      {modalOpen && <AddTransactionModal />}
    </div>
  );
}
