// src/components/Layout/NotificationPanel.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { budgetAPI } from '../../utils/api';
import { useApp } from '../../context/AppContext';

export default function NotificationPanel() {
  const { currentMonth, currentYear, refreshKey } = useApp();
  const [open, setOpen]           = useState(false);
  const [alerts, setAlerts]       = useState([]);
  const [dismissed, setDismissed] = useState(new Set());
  const panelRef                  = useRef(null);

  // Generate budget alerts
  useEffect(() => {
    budgetAPI.get({ month: currentMonth, year: currentYear })
      .then(res => {
        const cats = res.data?.data?.categories || [];
        const newAlerts = [];

        cats.forEach(cat => {
          const pct = cat.percentage || 0;
          if (pct >= 100) {
            newAlerts.push({ id:`over-${cat.name}`, type:'error', icon:AlertTriangle, title:`${cat.name} budget exceeded`, desc:`You've spent ₹${(cat.spent||0).toLocaleString('en-IN')} of your ₹${(cat.limit||0).toLocaleString('en-IN')} limit.`, time:'Just now' });
          } else if (pct >= (cat.alertAt || 80)) {
            newAlerts.push({ id:`warn-${cat.name}`, type:'warning', icon:AlertTriangle, title:`${cat.name} at ${pct}%`, desc:`Getting close to your ${cat.name} budget limit. ₹${((cat.limit||0)-(cat.spent||0)).toLocaleString('en-IN')} remaining.`, time:'This month' });
          }
        });

        // Static tips
        newAlerts.push({ id:'tip-saving', type:'info', icon:Info, title:'Saving tip', desc:'Transfer your savings to a separate account on salary day to avoid spending it.', time:'Today' });

        setAlerts(newAlerts);
      })
      .catch(() => {
        setAlerts([{ id:'tip-1', type:'info', icon:Info, title:'Welcome to Kharcha!', desc:'Add your first expense to start tracking your finances.', time:'Now' }]);
      });
  }, [currentMonth, currentYear, refreshKey]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const visible = alerts.filter(a => !dismissed.has(a.id));
  const unread  = visible.length;

  const COLORS = { error:'var(--red)', warning:'var(--amber)', info:'var(--blue)' };
  const BG     = { error:'var(--red-soft)', warning:'var(--amber-soft)', info:'var(--blue-soft)' };

  return (
    <div ref={panelRef} style={{ position:'relative' }}>
      <button className="icon-btn notif-btn" onClick={() => setOpen(!open)} title="Notifications" style={{ position:'relative' }}>
        <Bell size={16} />
        {unread > 0 && (
          <span style={{ position:'absolute', top:2, right:2, width:16, height:16, background:'var(--red)', borderRadius:'50%', fontSize:9, fontWeight:700, color:'white', display:'flex', alignItems:'center', justifyContent:'center', border:'1.5px solid var(--bg2)' }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity:0, y:8, scale:0.97 }}
            animate={{ opacity:1, y:0, scale:1 }}
            exit={{ opacity:0, y:8, scale:0.97 }}
            transition={{ duration:0.15 }}
            style={{ position:'absolute', right:0, top:'calc(100% + 8px)', width:340, background:'var(--bg2)', border:'1px solid var(--border2)', borderRadius:'var(--radius)', boxShadow:'0 8px 32px rgba(0,0,0,0.3)', zIndex:200, overflow:'hidden' }}
          >
            {/* Header */}
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 16px 12px', borderBottom:'1px solid var(--border)' }}>
              <div style={{ fontFamily:'Syne,sans-serif', fontSize:14, fontWeight:600 }}>Notifications</div>
              {unread > 0 && (
                <button style={{ fontSize:11, color:'var(--accent2)', background:'none', border:'none', cursor:'pointer', fontFamily:'inherit' }} onClick={() => setDismissed(new Set(alerts.map(a=>a.id)))}>
                  Mark all read
                </button>
              )}
            </div>

            {/* Alert list */}
            <div style={{ maxHeight:340, overflowY:'auto' }}>
              {visible.length === 0 ? (
                <div style={{ padding:'32px 16px', textAlign:'center' }}>
                  <div style={{ fontSize:28, marginBottom:8 }}>🎉</div>
                  <div style={{ fontSize:13, color:'var(--text2)' }}>All caught up!</div>
                  <div style={{ fontSize:12, color:'var(--text3)' }}>No new notifications</div>
                </div>
              ) : visible.map(alert => {
                const Icon = alert.icon;
                return (
                  <div key={alert.id} style={{ display:'flex', gap:10, padding:'12px 16px', borderBottom:'1px solid var(--border)', transition:'background 0.1s' }}
                    onMouseEnter={e=>e.currentTarget.style.background='var(--bg3)'}
                    onMouseLeave={e=>e.currentTarget.style.background='transparent'}
                  >
                    <div style={{ width:32, height:32, borderRadius:9, background:BG[alert.type], display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <Icon size={14} style={{ color:COLORS[alert.type] }} />
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:13, fontWeight:500, marginBottom:2 }}>{alert.title}</div>
                      <div style={{ fontSize:12, color:'var(--text3)', lineHeight:1.4 }}>{alert.desc}</div>
                      <div style={{ fontSize:10, color:'var(--text3)', marginTop:4 }}>{alert.time}</div>
                    </div>
                    <button className="icon-btn" onClick={() => setDismissed(prev => new Set([...prev, alert.id]))} style={{ alignSelf:'flex-start', padding:2 }}>
                      <X size={12} />
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
