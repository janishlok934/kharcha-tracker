// src/components/Dashboard/StatCard.jsx
import React from 'react';
import { motion } from 'framer-motion';

export function StatCard({ label, value, subtext, icon: Icon, color, soft, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity:0, y:14 }}
      animate={{ opacity:1, y:0 }}
      transition={{ delay, duration:0.28 }}
      className="stat-card"
    >
      <div className="stat-label">
        {Icon && (
          <div className="stat-icon" style={{ background: soft, color }}>
            <Icon size={13} />
          </div>
        )}
        {label}
      </div>
      <div className="stat-value" style={{ color }}>{value}</div>
      {subtext && (
        <div style={{ fontSize:12, color:'var(--text3)', marginTop:2 }}>{subtext}</div>
      )}
    </motion.div>
  );
}

export function SkeletonStatCard() {
  return (
    <div className="stat-card">
      <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:10 }}>
        <div className="skeleton" style={{ width:24, height:24, borderRadius:6 }} />
        <div className="skeleton" style={{ height:11, width:'55%' }} />
      </div>
      <div className="skeleton" style={{ height:28, width:'70%', marginBottom:6 }} />
      <div className="skeleton" style={{ height:10, width:'45%' }} />
    </div>
  );
}

export function SkeletonList({ rows = 5 }) {
  return (
    <>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} style={{ display:'flex', gap:12, padding:'11px 14px', alignItems:'center' }}>
          <div className="skeleton" style={{ width:38, height:38, borderRadius:11, flexShrink:0 }} />
          <div style={{ flex:1 }}>
            <div className="skeleton" style={{ height:13, width:'52%', marginBottom:7 }} />
            <div className="skeleton" style={{ height:10, width:'32%' }} />
          </div>
          <div style={{ textAlign:'right' }}>
            <div className="skeleton" style={{ height:15, width:70, marginBottom:5 }} />
            <div className="skeleton" style={{ height:10, width:50 }} />
          </div>
        </div>
      ))}
    </>
  );
}

export function EmptyState({ icon = '📭', title = 'Nothing here yet', subtitle = '', action }) {
  return (
    <div style={{ padding:'48px 24px', textAlign:'center' }}>
      <div style={{ fontSize:44, marginBottom:14 }}>{icon}</div>
      <div style={{ fontSize:16, fontWeight:500, color:'var(--text)', marginBottom:6 }}>{title}</div>
      {subtitle && <div style={{ fontSize:13, color:'var(--text3)', marginBottom:16, maxWidth:280, margin:'0 auto 16px' }}>{subtitle}</div>}
      {action && (
        <button className="btn btn-primary" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
}
