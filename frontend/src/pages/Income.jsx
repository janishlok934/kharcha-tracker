// src/pages/Income.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { Trash2, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useIncome } from '../hooks/useExpenses';
import { formatCurrency, formatDate } from '../utils/api';

export default function Income() {
  const { currentMonth, currentYear, openModal, refreshKey } = useApp();
  const { data, total, loading, remove } = useIncome({ month: currentMonth, year: currentYear }, refreshKey);

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18 }}>
        <div>
          <div style={{ fontSize:13, color:'var(--text3)', marginBottom:4 }}>Total Income this month</div>
          <div style={{ fontFamily:'Syne,sans-serif', fontSize:28, fontWeight:700, color:'var(--green)' }}>{formatCurrency(total)}</div>
        </div>
        <button className="btn btn-primary" onClick={()=>openModal('income')}>
          <Plus size={14} /> Add Income
        </button>
      </div>

      <div className="chart-card">
        {loading ? <div style={{ padding:32, textAlign:'center', color:'var(--text3)' }}>Loading...</div>
        : data.length === 0 ? (
          <div style={{ padding:48, textAlign:'center', color:'var(--text3)' }}>
            <div style={{ fontSize:36, marginBottom:10 }}>💼</div>
            <div>No income recorded this month</div>
          </div>
        ) : data.map((inc, i) => (
          <motion.div key={inc._id} initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.04 }}
            style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 14px', borderRadius:'var(--radius-sm)' }}>
            <div style={{ width:36, height:36, borderRadius:10, background:'var(--green-soft)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16 }}>
              {inc.category === 'Salary' ? '💼' : inc.category === 'Freelance' ? '💻' : '💰'}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:14, fontWeight:500 }}>{inc.source}</div>
              <div style={{ fontSize:12, color:'var(--text3)', display:'flex', gap:6, marginTop:2 }}>
                <span style={{ background:'var(--bg3)', borderRadius:4, padding:'1px 6px' }}>{inc.category}</span>
                {inc.isRecurring && <span style={{ background:'var(--green-soft)', color:'var(--green)', borderRadius:4, padding:'1px 6px' }}>Recurring</span>}
              </div>
            </div>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontFamily:'Syne,sans-serif', fontSize:15, fontWeight:600, color:'var(--green)' }}>+{formatCurrency(inc.amount)}</div>
              <div style={{ fontSize:11, color:'var(--text3)' }}>{formatDate(inc.date)}</div>
            </div>
            <button className="icon-btn" onClick={()=>remove(inc._id)} style={{ color:'var(--red)', marginLeft:4 }}><Trash2 size={13} /></button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
