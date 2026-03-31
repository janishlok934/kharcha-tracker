// src/components/Expenses/TransactionRow.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { Pencil, Trash2, RotateCcw } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/api';

const CAT_COLORS = {
  Food:'#ff6b6b', Transport:'#4da6ff', Shopping:'#c084fc', Bills:'#ffb627',
  Health:'#ff5c7c', Entertainment:'#22c98a', Rent:'#7c5cfc', Education:'#34d399',
  Travel:'#f97316', Others:'#9896a8', Salary:'#22c98a', Freelance:'#4da6ff',
  Business:'#c084fc', Investment:'#34d399', Gift:'#f97316',
};
const CAT_ICONS = {
  Food:'🍕', Transport:'🚗', Shopping:'🛍️', Bills:'⚡', Health:'❤️',
  Entertainment:'🎬', Rent:'🏠', Education:'📚', Travel:'✈️', Others:'📌',
  Salary:'💼', Freelance:'💻', Business:'🏢', Investment:'📈', Gift:'🎁',
};
const PAYMENT_ICONS = { UPI:'📲', Card:'💳', Cash:'💵', NetBanking:'🏦', Wallet:'👜' };

export default function TransactionRow({ txn, index = 0, onEdit, onDelete, showType = false }) {
  const isExpense = txn.type !== 'income' && !txn.source; // expenses don't have "source"
  const color = CAT_COLORS[txn.category] || '#888';

  return (
    <motion.div
      initial={{ opacity:0, x:-8 }}
      animate={{ opacity:1, x:0 }}
      transition={{ delay: index * 0.03, duration:0.2 }}
      className="txn-item"
      style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 12px', borderRadius:'var(--radius-sm)', transition:'background 0.1s', cursor:'default' }}
      onMouseEnter={e => e.currentTarget.style.background='var(--bg3)'}
      onMouseLeave={e => e.currentTarget.style.background='transparent'}
    >
      {/* Category icon */}
      <div style={{ width:38, height:38, borderRadius:11, background:`${color}22`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:17, flexShrink:0 }}>
        {CAT_ICONS[txn.category] || '📌'}
      </div>

      {/* Details */}
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontSize:14, fontWeight:500, color:'var(--text)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
          {txn.description || txn.source}
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:5, marginTop:3, flexWrap:'wrap' }}>
          <span style={{ background:'var(--bg3)', borderRadius:5, padding:'1px 7px', fontSize:11, color:'var(--text2)' }}>{txn.category}</span>
          {txn.paymentMethod && (
            <span style={{ background:'var(--bg3)', borderRadius:5, padding:'1px 7px', fontSize:11, color:'var(--text3)' }}>
              {PAYMENT_ICONS[txn.paymentMethod]} {txn.paymentMethod}
            </span>
          )}
          {txn.isRecurring && (
            <span style={{ background:'var(--accent-soft)', color:'var(--accent2)', borderRadius:5, padding:'1px 7px', fontSize:10, display:'flex', alignItems:'center', gap:3 }}>
              <RotateCcw size={9} /> {txn.recurringType}
            </span>
          )}
          {txn.notes && (
            <span style={{ fontSize:11, color:'var(--text3)', maxWidth:120, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
              {txn.notes}
            </span>
          )}
        </div>
      </div>

      {/* Amount + date */}
      <div style={{ textAlign:'right', flexShrink:0 }}>
        <div style={{ fontFamily:'Syne,sans-serif', fontSize:15, fontWeight:600, color: isExpense ? 'var(--red)' : 'var(--green)' }}>
          {isExpense ? '−' : '+'}{formatCurrency(txn.amount)}
        </div>
        <div style={{ fontSize:11, color:'var(--text3)', marginTop:2 }}>
          {formatDate(txn.date)}
        </div>
      </div>

      {/* Actions */}
      {(onEdit || onDelete) && (
        <div style={{ display:'flex', gap:2, flexShrink:0, marginLeft:4 }}>
          {onEdit && (
            <button className="icon-btn" onClick={() => onEdit(txn)} title="Edit" style={{ padding:6 }}>
              <Pencil size={13} />
            </button>
          )}
          {onDelete && (
            <button className="icon-btn" onClick={() => onDelete(txn._id)} title="Delete" style={{ padding:6, color:'var(--red)' }}>
              <Trash2 size={13} />
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}
