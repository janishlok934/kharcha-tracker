// src/pages/Budget.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bar } from 'react-chartjs-2';
import { Chart, BarElement, CategoryScale, LinearScale, Tooltip } from 'chart.js';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { useBudget } from '../hooks/useExpenses';
import { budgetAPI } from '../utils/api';
import { formatCurrency } from '../utils/api';

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip);

const CAT_ICONS = { Food:'🍕',Transport:'🚗',Shopping:'🛍️',Bills:'⚡',Health:'❤️',Entertainment:'🎬',Rent:'🏠' };

export default function Budget() {
  const { currentMonth, currentYear, refreshKey, triggerRefresh } = useApp();
  const { data, loading } = useBudget(currentMonth, currentYear, refreshKey);
  const [editing, setEditing] = useState(null); // { name, limit }
  const [saving, setSaving]   = useState(false);

  const cats = data?.data?.categories || [];

  const saveBudget = async () => {
    setSaving(true);
    try {
      const updated = cats.map(c => c.name === editing.name ? { ...c, limit: parseFloat(editing.limit) } : c);
      await budgetAPI.set({ month: currentMonth, year: currentYear, categories: updated.map(c=>({ name:c.name, limit:c.limit, alertAt:c.alertAt||80 })) });
      toast.success('Budget updated!');
      triggerRefresh();
      setEditing(null);
    } catch { toast.error('Failed to save budget'); }
    finally { setSaving(false); }
  };

  const chartData = {
    labels: cats.map(c => c.name),
    datasets: [
      { label:'Budget', data:cats.map(c=>c.limit), backgroundColor:'rgba(124,92,252,0.2)', borderColor:'#7c5cfc', borderWidth:1, borderRadius:6 },
      { label:'Spent', data:cats.map(c=>c.spent||0), backgroundColor:cats.map(c=>(c.spent||0)>c.limit?'rgba(255,92,124,0.6)':'rgba(34,201,138,0.6)'), borderRadius:6 },
    ],
  };
  const chartOptions = { responsive:true, maintainAspectRatio:false, plugins:{ legend:{ display:false } }, scales:{ x:{ grid:{ display:false }, ticks:{ color:'#9896a8',font:{size:11} } }, y:{ grid:{ color:'rgba(255,255,255,0.04)' }, ticks:{ color:'#9896a8', callback:v=>'₹'+Math.round(v/1000)+'k' } } } };

  if (loading) return <div style={{ padding:48, textAlign:'center', color:'var(--text3)' }}>Loading budgets...</div>;

  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:24 }}>
        {cats.map((cat, i) => {
          const pct = cat.limit ? Math.min(100, Math.round((cat.spent||0)/cat.limit*100)) : 0;
          const over = pct >= 100;
          const warn = pct >= (cat.alertAt||80);
          const barColor = over ? 'var(--red)' : warn ? 'var(--amber)' : 'var(--green)';
          return (
            <motion.div key={cat.name} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.05 }} className="chart-card">
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8 }}>
                <div style={{ display:'flex', alignItems:'center', gap:7, fontSize:13, fontWeight:500 }}>
                  <span>{CAT_ICONS[cat.name]||'📌'}</span> {cat.name}
                  {over && <span style={{ background:'var(--red-soft)', color:'var(--red)', fontSize:10, padding:'1px 7px', borderRadius:20 }}>Over!</span>}
                  {!over && warn && <span style={{ background:'var(--amber-soft)', color:'var(--amber)', fontSize:10, padding:'1px 7px', borderRadius:20 }}>⚠ Near</span>}
                </div>
                <button className="icon-btn" style={{ fontSize:11, color:'var(--accent2)' }} onClick={()=>setEditing({ name:cat.name, limit:cat.limit })}>Edit</button>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:'var(--text3)', marginBottom:8 }}>
                <span>Spent: <strong style={{ color:'var(--text)' }}>{formatCurrency(cat.spent||0)}</strong></span>
                <span>Limit: {formatCurrency(cat.limit)}</span>
              </div>
              <div style={{ height:8, background:'var(--bg3)', borderRadius:10, overflow:'hidden' }}>
                <motion.div initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ duration:0.6, delay:i*0.05 }} style={{ height:'100%', background:barColor, borderRadius:10 }} />
              </div>
              <div style={{ fontSize:11, color:'var(--text3)', marginTop:4, textAlign:'right' }}>{pct}% used</div>
            </motion.div>
          );
        })}
      </div>

      {/* Bar chart */}
      <div className="chart-card" style={{ marginBottom:24 }}>
        <div className="chart-title" style={{ marginBottom:16 }}>Budget Overview</div>
        <div style={{ position:'relative', height:240 }}>
          <Bar data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setEditing(null)}>
          <div className="modal" style={{ maxWidth:320 }}>
            <div className="modal-title">Edit {editing.name} Budget</div>
            <div className="form-field" style={{ marginBottom:16 }}>
              <label className="form-label">Monthly Limit (₹)</label>
              <input className="form-input" type="number" value={editing.limit} onChange={e=>setEditing({ ...editing, limit:e.target.value })} min="0" autoFocus />
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={()=>setEditing(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveBudget} disabled={saving}>{saving?'Saving...':'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
