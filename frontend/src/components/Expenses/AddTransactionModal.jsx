// src/components/Expenses/AddTransactionModal.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Wand2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { expensesAPI, incomeAPI } from '../../utils/api';
import { useApp } from '../../context/AppContext';

const EXPENSE_CATS = ['Food','Transport','Shopping','Bills','Health','Entertainment','Rent','Education','Travel','Others'];
const INCOME_CATS  = ['Salary','Freelance','Business','Investment','Gift','Others'];
const PAYMENTS     = ['UPI','Card','Cash','NetBanking','Wallet'];

const CAT_ICONS = {
  Food:'🍕', Transport:'🚗', Shopping:'🛍️', Bills:'⚡', Health:'❤️',
  Entertainment:'🎬', Rent:'🏠', Education:'📚', Travel:'✈️', Others:'📌',
  Salary:'💼', Freelance:'💻', Business:'🏢', Investment:'📈', Gift:'🎁',
};

// Auto-detect category from description text
const autoKeywords = {
  Food:['food','swiggy','zomato','restaurant','eat','lunch','dinner','coffee','tea','pizza','burger','grocery','bigbasket','dunzo'],
  Transport:['uber','ola','rapido','petrol','fuel','metro','bus','train','cab','auto','flight','irctc'],
  Shopping:['amazon','flipkart','myntra','buy','order','shop','mall','meesho','nykaa'],
  Bills:['bill','electricity','bescom','water','gas','internet','recharge','jio','airtel','bsnl'],
  Health:['doctor','hospital','medicine','pharma','gym','apollo','medplus','netmeds'],
  Entertainment:['netflix','hotstar','spotify','movie','pvr','inox','concert','prime'],
  Rent:['rent','house','flat','pg','accommodation'],
  Education:['course','udemy','coursera','book','fee','college','tuition'],
  Travel:['hotel','booking','oyo','holiday','trip','makemytrip'],
};

const detectCategory = (text) => {
  const low = text.toLowerCase();
  for (const [cat, keywords] of Object.entries(autoKeywords)) {
    if (keywords.some(k => low.includes(k))) return cat;
  }
  return null;
};

export default function AddTransactionModal() {
  const { closeModal, modalType, editingItem, triggerRefresh } = useApp();
  const [type, setType]         = useState(modalType);
  const [amount, setAmount]     = useState(editingItem?.amount || '');
  const [desc, setDesc]         = useState(editingItem?.description || editingItem?.source || '');
  const [category, setCategory] = useState(editingItem?.category || (modalType === 'expense' ? 'Food' : 'Salary'));
  const [date, setDate]         = useState(editingItem?.date ? editingItem.date.slice(0, 10) : new Date().toISOString().slice(0, 10));
  const [payment, setPayment]   = useState(editingItem?.paymentMethod || 'UPI');
  const [notes, setNotes]       = useState(editingItem?.notes || '');
  const [recurring, setRecurring] = useState(editingItem?.recurringType || 'none');
  const [saving, setSaving]     = useState(false);
  const [autoDetected, setAuto] = useState(false);

  const cats = type === 'expense' ? EXPENSE_CATS : INCOME_CATS;

  // Auto-categorize on description change
  useEffect(() => {
    if (!editingItem && desc.length > 3) {
      const detected = detectCategory(desc);
      if (detected && type === 'expense') {
        setCategory(detected);
        setAuto(true);
        setTimeout(() => setAuto(false), 2000);
      }
    }
  }, [desc]);

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) { toast.error('Enter a valid amount'); return; }
    if (!desc.trim()) { toast.error('Enter a description'); return; }

    setSaving(true);
    try {
      const payload = {
        amount: parseFloat(amount),
        description: desc, source: desc,
        category, date, paymentMethod: payment,
        notes, recurringType: recurring,
        isRecurring: recurring !== 'none',
      };

      if (editingItem) {
        if (type === 'expense') await expensesAPI.update(editingItem._id, payload);
        else await incomeAPI.update(editingItem._id, payload);
        toast.success('Updated successfully!');
      } else {
        if (type === 'expense') await expensesAPI.create(payload);
        else await incomeAPI.create(payload);
        toast.success(`${type === 'expense' ? 'Expense' : 'Income'} added!`);
      }

      triggerRefresh();
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => e.target === e.currentTarget && closeModal()}
      >
        <motion.div
          className="modal"
          initial={{ scale: 0.95, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.95, y: 20, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        >
          {/* Header */}
          <div className="modal-header">
            <h2 className="modal-title">{editingItem ? 'Edit' : 'Add'} Transaction</h2>
            <button className="icon-btn" onClick={closeModal}><X size={16} /></button>
          </div>

          {/* Type toggle */}
          <div className="type-toggle">
            <button className={`type-btn ${type === 'expense' ? 'active-expense' : ''}`} onClick={() => { setType('expense'); setCategory('Food'); }}>
              Expense
            </button>
            <button className={`type-btn ${type === 'income' ? 'active-income' : ''}`} onClick={() => { setType('income'); setCategory('Salary'); }}>
              Income
            </button>
          </div>

          {/* Form */}
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Amount (₹)</label>
              <input className="form-input" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" min="0" step="0.01" autoFocus />
            </div>
            <div className="form-field">
              <label className="form-label">Date</label>
              <input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>

            <div className="form-field full">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                Description
                {autoDetected && <span style={{ color: 'var(--accent2)', fontSize: 11, display: 'flex', alignItems: 'center', gap: 3 }}><Wand2 size={11} /> Auto-detected!</span>}
              </label>
              <input className="form-input" type="text" value={desc} onChange={e => setDesc(e.target.value)} placeholder="What was this for?" />
            </div>

            <div className="form-field full">
              <label className="form-label">Category</label>
              <div className="cat-picker">
                {cats.map(cat => (
                  <button key={cat} className={`cat-pill ${category === cat ? 'selected' : ''}`} onClick={() => setCategory(cat)}>
                    {CAT_ICONS[cat]} {cat}
                  </button>
                ))}
              </div>
            </div>

            {type === 'expense' && (
              <div className="form-field">
                <label className="form-label">Payment Method</label>
                <select className="form-input" value={payment} onChange={e => setPayment(e.target.value)}>
                  {PAYMENTS.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
            )}

            <div className="form-field">
              <label className="form-label">Recurring</label>
              <select className="form-input" value={recurring} onChange={e => setRecurring(e.target.value)}>
                <option value="none">One-time</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>

            <div className="form-field full">
              <label className="form-label">Notes (optional)</label>
              <input className="form-input" type="text" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any extra details..." />
            </div>
          </div>

          {/* Actions */}
          <div className="modal-actions">
            <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
              {saving ? 'Saving...' : editingItem ? 'Update' : 'Save Transaction'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
