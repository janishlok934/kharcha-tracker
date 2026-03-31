const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', required: true, index: true,
  },
  amount: {
    type: Number, required: [true, 'Amount is required'], min: [0.01, 'Amount must be positive'],
  },
  description: {
    type: String, required: [true, 'Description is required'],
    trim: true, maxlength: [200, 'Description too long'],
  },
  category: {
    type: String,
    enum: ['Food','Transport','Shopping','Bills','Health','Entertainment','Rent','Education','Travel','Others'],
    required: [true, 'Category is required'],
  },
  date: { type: Date, required: true, default: Date.now },
  paymentMethod: {
    type: String, enum: ['UPI','Card','Cash','NetBanking','Wallet'],
    default: 'UPI',
  },
  notes: { type: String, trim: true, maxlength: 500 },
  receipt: { type: String, default: '' }, // image URL
  tags: [{ type: String, trim: true }],
  isRecurring: { type: Boolean, default: false },
  recurringType: { type: String, enum: ['daily','weekly','monthly','none'], default: 'none' },
  familyShared: { type: Boolean, default: false },
}, { timestamps: true });

// Indexes for fast queries
expenseSchema.index({ user: 1, date: -1 });
expenseSchema.index({ user: 1, category: 1 });

module.exports = mongoose.model('Expense', expenseSchema);
