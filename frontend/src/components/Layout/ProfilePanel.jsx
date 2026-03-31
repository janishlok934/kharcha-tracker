// src/components/Layout/ProfilePanel.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Settings, User, Lock, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const CURRENCIES = [
  { code:'INR', symbol:'₹', name:'Indian Rupee' },
  { code:'USD', symbol:'$', name:'US Dollar' },
  { code:'EUR', symbol:'€', name:'Euro' },
  { code:'GBP', symbol:'£', name:'British Pound' },
  { code:'AED', symbol:'د.إ', name:'UAE Dirham' },
];

export default function ProfilePanel() {
  const { user, logout, updateUser } = useAuth();
  const [open, setOpen]      = useState(false);
  const [tab, setTab]        = useState('profile'); // 'profile' | 'security' | 'preferences'
  const [name, setName]      = useState(user?.name || '');
  const [currency, setCurr]  = useState(user?.currency || 'INR');
  const [currPw, setCurrPw]  = useState('');
  const [newPw, setNewPw]    = useState('');
  const [saving, setSaving]  = useState(false);

  const initials = user?.name?.split(' ').map(n=>n[0]).join('').toUpperCase() || 'U';

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await authAPI.profile({ name, currency });
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const changePassword = async () => {
    if (newPw.length < 6) { toast.error('New password must be 6+ chars'); return; }
    setSaving(true);
    try {
      await authAPI.changePassword({ currentPassword: currPw, newPassword: newPw });
      toast.success('Password changed!');
      setCurrPw(''); setNewPw('');
    } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ position:'relative' }}>
      <div className="user-card" style={{ cursor:'pointer' }} onClick={() => setOpen(!open)}>
        <div className="avatar">{initials}</div>
        <div className="user-info">
          <div className="name">{user?.name}</div>
          <div className="email">{user?.email}</div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity:0, y:8 }}
            animate={{ opacity:1, y:0 }}
            exit={{ opacity:0, y:8 }}
            style={{ position:'fixed', bottom:80, left:16, width:300, background:'var(--bg2)', border:'1px solid var(--border2)', borderRadius:'var(--radius)', boxShadow:'0 8px 32px rgba(0,0,0,0.4)', zIndex:200 }}
          >
            {/* Tabs */}
            <div style={{ display:'flex', borderBottom:'1px solid var(--border)', padding:'4px 8px 0' }}>
              {[{ id:'profile', icon:User, label:'Profile' }, { id:'security', icon:Lock, label:'Security' }, { id:'preferences', icon:Globe, label:'Prefs' }].map(t => (
                <button key={t.id} onClick={()=>setTab(t.id)} style={{ flex:1, padding:'8px 6px', background:'none', border:'none', borderBottom:`2px solid ${tab===t.id?'var(--accent)':'transparent'}`, color:tab===t.id?'var(--accent2)':'var(--text3)', cursor:'pointer', fontSize:12, display:'flex', alignItems:'center', justifyContent:'center', gap:4, transition:'all 0.15s', fontFamily:'inherit' }}>
                  <t.icon size={12} /> {t.label}
                </button>
              ))}
            </div>

            <div style={{ padding:16 }}>
              {tab === 'profile' && (
                <>
                  <div style={{ textAlign:'center', marginBottom:14 }}>
                    <div style={{ width:52, height:52, borderRadius:'50%', background:'linear-gradient(135deg,var(--accent),#c084fc)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, fontWeight:700, color:'white', margin:'0 auto 8px' }}>{initials}</div>
                    <div style={{ fontSize:13, color:'var(--text2)' }}>{user?.email}</div>
                  </div>
                  <div className="form-field" style={{ marginBottom:10 }}>
                    <label className="form-label">Display Name</label>
                    <input className="form-input" value={name} onChange={e=>setName(e.target.value)} />
                  </div>
                  <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center', marginBottom:8 }} onClick={saveProfile} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Profile'}
                  </button>
                </>
              )}

              {tab === 'security' && (
                <>
                  <div className="form-field" style={{ marginBottom:10 }}>
                    <label className="form-label">Current Password</label>
                    <input className="form-input" type="password" value={currPw} onChange={e=>setCurrPw(e.target.value)} placeholder="••••••" />
                  </div>
                  <div className="form-field" style={{ marginBottom:14 }}>
                    <label className="form-label">New Password</label>
                    <input className="form-input" type="password" value={newPw} onChange={e=>setNewPw(e.target.value)} placeholder="Min 6 characters" />
                  </div>
                  <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }} onClick={changePassword} disabled={saving}>
                    {saving ? 'Updating...' : 'Change Password'}
                  </button>
                </>
              )}

              {tab === 'preferences' && (
                <>
                  <div className="form-field" style={{ marginBottom:14 }}>
                    <label className="form-label">Currency</label>
                    <select className="form-input" value={currency} onChange={e=>setCurr(e.target.value)}>
                      {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.symbol} {c.name}</option>)}
                    </select>
                  </div>
                  <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center', marginBottom:8 }} onClick={saveProfile} disabled={saving}>
                    Save Preferences
                  </button>
                </>
              )}

              <button className="btn btn-ghost" style={{ width:'100%', justifyContent:'center', color:'var(--red)', borderColor:'rgba(255,92,124,0.2)', marginTop:4 }} onClick={() => { setOpen(false); logout(); }}>
                <LogOut size={13} /> Sign Out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
