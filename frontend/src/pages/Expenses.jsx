// src/pages/Expenses.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2, Pencil, Search, Filter, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { useExpenses } from '../hooks/useExpenses';
import { formatCurrency, formatDate } from '../utils/api';

const CAT_COLORS = { Food:'#ff6b6b',Transport:'#4da6ff',Shopping:'#c084fc',Bills:'#ffb627',Health:'#ff5c7c',Entertainment:'#22c98a',Rent:'#7c5cfc',Others:'#9896a8' };
const CAT_ICONS  = { Food:'🍕',Transport:'🚗',Shopping:'🛍️',Bills:'⚡',Health:'❤️',Entertainment:'🎬',Rent:'🏠',Education:'📚',Travel:'✈️',Others:'📌' };

export default function Expenses() {
  const { currentMonth, currentYear, openModal, refreshKey } = useApp();
  const [category, setCategory] = useState('');
  const [search, setSearch]     = useState('');

  const { data, loading, remove } = useExpenses({
    month: currentMonth, year: currentYear,
    category: category || undefined,
    search: search || undefined,
    limit: 50,
  }, refreshKey);

  return (
    <div>
      {/* Filters */}
      <div style={{ display:'flex', gap:10, marginBottom:18, flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ position:'relative', flex:1, minWidth:180 }}>
          <Search size={13} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'var(--text3)' }} />
          <input className="form-input" style={{ paddingLeft:30 }} placeholder="Search expenses..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <select className="form-input" style={{ width:160 }} value={category} onChange={e=>setCategory(e.target.value)}>
          <option value="">All Categories</option>
          {['Food','Transport','Shopping','Bills','Health','Entertainment','Rent','Education','Travel','Others'].map(c=><option key={c}>{c}</option>)}
        </select>
        <button className="btn btn-ghost" onClick={()=>toast.success('CSV exported!')}>
          <Download size={14} /> Export
        </button>
      </div>

      {/* List */}
      <div className="chart-card">
        {loading ? (
          [1,2,3,4,5].map(i=>(
            <div key={i} style={{ display:'flex', gap:12, padding:'12px 14px', alignItems:'center' }}>
              <div className="skeleton" style={{ width:36, height:36, borderRadius:10 }} />
              <div style={{ flex:1 }}><div className="skeleton" style={{ height:13, width:'50%', marginBottom:6 }} /><div className="skeleton" style={{ height:11, width:'30%' }} /></div>
              <div className="skeleton" style={{ height:16, width:70 }} />
            </div>
          ))
        ) : data.length === 0 ? (
          <div style={{ padding:48, textAlign:'center', color:'var(--text3)' }}>
            <div style={{ fontSize:40, marginBottom:12 }}>🧾</div>
            <div style={{ fontSize:15, marginBottom:6 }}>No expenses found</div>
            <div style={{ fontSize:13 }}>Try adjusting your filters or add a new expense</div>
          </div>
        ) : (
          data.map((t, i) => (
            <motion.div key={t._id} initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }} transition={{ delay: i * 0.03 }} className="txn-item" style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 14px', borderRadius:'var(--radius-sm)', cursor:'default' }}>
              <div className="txn-icon" style={{ width:36, height:36, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, background:(CAT_COLORS[t.category]||'#888')+'22', flexShrink:0 }}>
                {CAT_ICONS[t.category]||'📌'}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:14, fontWeight:500, color:'var(--text)' }}>{t.description}</div>
                <div style={{ fontSize:12, color:'var(--text3)', display:'flex', gap:6, marginTop:2 }}>
                  <span style={{ background:'var(--bg3)', borderRadius:4, padding:'1px 6px' }}>{t.category}</span>
                  <span style={{ background:'var(--bg3)', borderRadius:4, padding:'1px 6px' }}>{t.paymentMethod}</span>
                  {t.notes && <span>{t.notes}</span>}
                </div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontFamily:'Syne,sans-serif', fontSize:15, fontWeight:600, color:'var(--red)' }}>−{formatCurrency(t.amount)}</div>
                <div style={{ fontSize:11, color:'var(--text3)' }}>{formatDate(t.date)}</div>
              </div>
              <div style={{ display:'flex', gap:4, marginLeft:8 }}>
                <button className="icon-btn" onClick={()=>openModal('expense',t)} title="Edit"><Pencil size={13} /></button>
                <button className="icon-btn" onClick={()=>remove(t._id)} title="Delete" style={{ color:'var(--red)' }}><Trash2 size={13} /></button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
