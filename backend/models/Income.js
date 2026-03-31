const mongoose = require('mongoose');

// ─── Income ──────────────────────────────────────────────────────────────────
const incomeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  amount: { type: Number, required: true, min: 0.01 },
  source: { type: String, required: true, trim: true },
  category: { type: String, enum: ['Salary','Freelance','Business','Investment','Gift','Others'], default: 'Salary' },
  date: { type: Date, required: true, default: Date.now },
  notes: { type: String, trim: true },
  isRecurring: { type: Boolean, default: false },
  recurringType: { type: String, enum: ['monthly','weekly','none'], default: 'none' },
}, { timestamps: true });

incomeSchema.index({ user: 1, date: -1 });

// ─── Budget ──────────────────────────────────────────────────────────────────
const budgetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  month: { type: Number, required: true, min: 1, max: 12 },  // 1–12
  year: { type: Number, required: true },
  categories: [{
    name: { type: String, required: true },
    limit: { type: Number, required: true, min: 0 },
    alertAt: { type: Number, default: 80 }, // % threshold for alert
  }],
}, { timestamps: true });

budgetSchema.index({ user: 1, month: 1, year: 1 }, { unique: true });

// ─── Goal ────────────────────────────────────────────────────────────────────
const goalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  emoji: { type: String, default: '🎯' },
  targetAmount: { type: Number, required: true, min: 1 },
  currentAmount: { type: Number, default: 0, min: 0 },
  deadline: { type: Date },
  category: { type: String, default: 'General' },
  isCompleted: { type: Boolean, default: false },
  contributions: [{
    amount: Number,
    date: { type: Date, default: Date.now },
    note: String,
  }],
}, { timestamps: true });

module.exports = {
  Income: mongoose.model('Income', incomeSchema),
  Budget: mongoose.model('Budget', budgetSchema),
  Goal:   mongoose.model('Goal', goalSchema),
};
