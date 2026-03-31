// src/pages/Goals.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { goalsAPI } from '../utils/api';
import { useApp } from '../context/AppContext';
import { useGoals } from '../hooks/useExpenses';
import { formatCurrency } from '../utils/api';

const EMOJIS = ['🎯','💻','🏖️','🚗','🏠','📱','✈️','🎓','💍','🛡️','📈','🎁'];

export default function Goals() {
  const { refreshKey, triggerRefresh } = useApp();
  const { data, loading } = useGoals(refreshKey);
  const goals = data?.data || [];

  const [showForm, setShowForm]   = useState(false);
  const [contribId, setContrib]   = useState(null);
  const [contribAmt, setContribAmt] = useState('');
  const [form, setForm] = useState({ name:'', emoji:'🎯', targetAmount:'', deadline:'' });

  const createGoal = async () => {
    if (!form.name || !form.targetAmount) { toast.error('Fill required fields'); return; }
    try {
      await goalsAPI.create({ ...form, targetAmount: parseFloat(form.targetAmount) });
      toast.success('Goal created!');
      triggerRefresh();
      setShowForm(false);
      setForm({ name:'', emoji:'🎯', targetAmount:'', deadline:'' });
    } catch { toast.error('Failed to create goal'); }
  };

  const contribute = async (id) => {
    if (!contribAmt || parseFloat(contribAmt) <= 0) { toast.error('Enter valid amount'); return; }
    try {
      await goalsAPI.contribute(id, { amount: parseFloat(contribAmt) });
      toast.success('Contribution added!');
      triggerRefresh();
      setContrib(null);
      setContribAmt('');
    } catch { toast.error('Failed to contribute'); }
  };

  if (loading) return <div style={{ padding:48, textAlign:'center', color:'var(--text3)' }}>Loading goals...</div>;

  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:14, marginBottom:24 }}>
        {goals.map((g, i) => {
          const pct = Math.round((g.currentAmount / g.targetAmount) * 100);
          return (
            <motion.div key={g._id} initial={{ opacity:0, scale:0.97 }} animate={{ opacity:1, scale:1 }} transition={{ delay:i*0.06 }} className="chart-card">
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                <div style={{ fontSize:28, marginBottom:8 }}>{g.emoji}</div>
                <button className="icon-btn" style={{ color:'var(--red)' }} onClick={async()=>{ await goalsAPI.delete(g._id); triggerRefresh(); toast.success('Goal deleted'); }}><Trash2 size={13} /></button>
              </div>
              <div style={{ fontSize:15, fontWeight:600, marginBottom:4 }}>{g.name}</div>
              {g.deadline && <div style={{ fontSize:11, color:'var(--text3)', marginBottom:10 }}>Target: {new Date(g.deadline).toLocaleDateString('en-IN',{ month:'short', year:'numeric' })}</div>}
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, marginBottom:6 }}>
                <span style={{ fontWeight:600 }}>{formatCurrency(g.currentAmount)}</span>
                <span style={{ color:'var(--text3)' }}>of {formatCurrency(g.targetAmount)}</span>
              </div>
              <div style={{ height:8, background:'var(--bg3)', borderRadius:10, overflow:'hidden', marginBottom:6 }}>
                <motion.div initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ duration:0.7, delay:i*0.06 }} style={{ height:'100%', background:g.isCompleted?'var(--green)':'var(--accent)', borderRadius:10 }} />
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:10 }}>
                <span style={{ fontSize:12, color:'var(--text3)' }}>{pct}% · {formatCurrency(g.targetAmount-g.currentAmount)} to go</span>
                {!g.isCompleted && (
                  <button className="btn btn-ghost" style={{ fontSize:11, padding:'4px 10px' }} onClick={()=>setContrib(g._id)}>+ Add</button>
                )}
                {g.isCompleted && <span style={{ fontSize:11, color:'var(--green)', fontWeight:500 }}>✅ Completed!</span>}
              </div>
              {contribId === g._id && (
                <div style={{ marginTop:12, display:'flex', gap:8 }}>
                  <input className="form-input" type="number" value={contribAmt} onChange={e=>setContribAmt(e.target.value)} placeholder="Amount (₹)" style={{ flex:1 }} autoFocus />
                  <button className="btn btn-primary" style={{ padding:'8px 12px' }} onClick={()=>contribute(g._id)}>Add</button>
                  <button className="btn btn-ghost" style={{ padding:'8px 12px' }} onClick={()=>setContrib(null)}>✕</button>
                </div>
              )}
            </motion.div>
          );
        })}

        {/* Add goal card */}
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} className="chart-card" style={{ border:'1px dashed var(--border2)', cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:180, gap:8 }} onClick={()=>setShowForm(true)}>
          <Plus size={28} style={{ color:'var(--text3)' }} />
          <div style={{ fontSize:13, color:'var(--text3)' }}>Add New Goal</div>
        </motion.div>
      </div>

      {/* Create modal */}
      {showForm && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setShowForm(false)}>
          <div className="modal">
            <div className="modal-title">New Financial Goal</div>
            <div className="form-grid">
              <div className="form-field full">
                <label className="form-label">Emoji</label>
                <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                  {EMOJIS.map(e=><button key={e} style={{ fontSize:20, background:form.emoji===e?'var(--accent-soft)':'var(--bg3)', border:form.emoji===e?'1px solid var(--accent)':'1px solid var(--border)', borderRadius:8, padding:'4px 8px', cursor:'pointer' }} onClick={()=>setForm({...form,emoji:e})}>{e}</button>)}
                </div>
              </div>
              <div className="form-field full">
                <label className="form-label">Goal Name</label>
                <input className="form-input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g., New Laptop, Goa Trip..." />
              </div>
              <div className="form-field">
                <label className="form-label">Target Amount (₹)</label>
                <input className="form-input" type="number" value={form.targetAmount} onChange={e=>setForm({...form,targetAmount:e.target.value})} placeholder="50000" />
              </div>
              <div className="form-field">
                <label className="form-label">Deadline</label>
                <input className="form-input" type="date" value={form.deadline} onChange={e=>setForm({...form,deadline:e.target.value})} />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={()=>setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={createGoal}>Create Goal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
