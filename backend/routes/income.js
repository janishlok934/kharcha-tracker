// ─── Income Routes ────────────────────────────────────────────────────────────
const express = require('express');
const { protect } = require('../middleware/auth');
const { Income, Budget, Goal } = require('../models/Income');
const Expense = require('../models/Expense');

// ─── Income Router ────────────────────────────────────────────────────────────
const incomeRouter = express.Router();
incomeRouter.use(protect);

incomeRouter.get('/', async (req, res) => {
  try {
    const { month, year } = req.query;
    const filter = { user: req.user._id };
    if (month && year) {
      filter.date = { $gte: new Date(year, month - 1, 1), $lte: new Date(year, month, 0, 23, 59, 59) };
    }
    const income = await Income.find(filter).sort({ date: -1 });
    const total = income.reduce((s, i) => s + i.amount, 0);
    res.json({ success: true, data: income, total });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

incomeRouter.post('/', async (req, res) => {
  try {
    const income = await Income.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: income });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

incomeRouter.put('/:id', async (req, res) => {
  try {
    const income = await Income.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true });
    if (!income) return res.status(404).json({ success: false, message: 'Income not found.' });
    res.json({ success: true, data: income });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

incomeRouter.delete('/:id', async (req, res) => {
  try {
    await Income.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Income deleted.' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ─── Budget Router ────────────────────────────────────────────────────────────
const budgetRouter = express.Router();
budgetRouter.use(protect);

// Get budget for a month (creates default if none exists)
budgetRouter.get('/', async (req, res) => {
  try {
    const month = parseInt(req.query.month) || new Date().getMonth() + 1;
    const year = parseInt(req.query.year) || new Date().getFullYear();

    let budget = await Budget.findOne({ user: req.user._id, month, year });
    if (!budget) {
      // Return default budget structure
      budget = {
        month, year,
        categories: [
          { name: 'Food', limit: 8000, alertAt: 80 },
          { name: 'Transport', limit: 4000, alertAt: 80 },
          { name: 'Shopping', limit: 5000, alertAt: 80 },
          { name: 'Bills', limit: 3000, alertAt: 80 },
          { name: 'Health', limit: 3000, alertAt: 80 },
          { name: 'Entertainment', limit: 2000, alertAt: 80 },
          { name: 'Rent', limit: 20000, alertAt: 90 },
        ],
      };
    }

    // Calculate actual spending per category
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
    const spending = await Expense.aggregate([
      { $match: { user: req.user._id, date: { $gte: start, $lte: end } } },
      { $group: { _id: '$category', spent: { $sum: '$amount' } } },
    ]);
    const spendMap = Object.fromEntries(spending.map(s => [s._id, s.spent]));

    const enriched = (budget.categories || budget._doc?.categories || []).map(cat => ({
      name: cat.name,
      limit: cat.limit,
      alertAt: cat.alertAt,
      spent: spendMap[cat.name] || 0,
      percentage: Math.round(((spendMap[cat.name] || 0) / cat.limit) * 100),
    }));

    res.json({ success: true, data: { ...budget, categories: enriched } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Set/update budget
budgetRouter.put('/', async (req, res) => {
  try {
    const { month, year, categories } = req.body;
    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, month, year },
      { categories },
      { upsert: true, new: true }
    );
    res.json({ success: true, data: budget });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ─── Goals Router ─────────────────────────────────────────────────────────────
const goalsRouter = express.Router();
goalsRouter.use(protect);

goalsRouter.get('/', async (req, res) => {
  try {
    const goals = await Goal.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: goals });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

goalsRouter.post('/', async (req, res) => {
  try {
    const goal = await Goal.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: goal });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

goalsRouter.post('/:id/contribute', async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });

    const { amount, note } = req.body;
    goal.currentAmount = Math.min(goal.targetAmount, goal.currentAmount + parseFloat(amount));
    goal.contributions.push({ amount, note, date: new Date() });
    if (goal.currentAmount >= goal.targetAmount) goal.isCompleted = true;
    await goal.save();

    res.json({ success: true, data: goal });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

goalsRouter.delete('/:id', async (req, res) => {
  try {
    await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Goal deleted.' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ─── Dashboard Router ─────────────────────────────────────────────────────────
const dashboardRouter = express.Router();
dashboardRouter.use(protect);

dashboardRouter.get('/', async (req, res) => {
  try {
    const month = parseInt(req.query.month) || new Date().getMonth() + 1;
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);

    // Prev month for comparison
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    const prevStart = new Date(prevYear, prevMonth - 1, 1);
    const prevEnd = new Date(prevYear, prevMonth, 0, 23, 59, 59);

    const [expenses, income, prevExpenses, prevIncome, goals, categoryBreakdown] = await Promise.all([
      Expense.aggregate([{ $match: { user: req.user._id, date: { $gte: start, $lte: end } } }, { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
      Income.aggregate([{ $match: { user: req.user._id, date: { $gte: start, $lte: end } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Expense.aggregate([{ $match: { user: req.user._id, date: { $gte: prevStart, $lte: prevEnd } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Income.aggregate([{ $match: { user: req.user._id, date: { $gte: prevStart, $lte: prevEnd } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Goal.find({ user: req.user._id, isCompleted: false }).limit(3),
      Expense.aggregate([{ $match: { user: req.user._id, date: { $gte: start, $lte: end } } }, { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } }, { $sort: { total: -1 } }]),
    ]);

    const totalExp = expenses[0]?.total || 0;
    const totalInc = income[0]?.total || 0;
    const prevExp  = prevExpenses[0]?.total || 0;
    const prevInc  = prevIncome[0]?.total || 0;

    res.json({
      success: true,
      data: {
        totalExpenses: totalExp,
        totalIncome: totalInc,
        savings: totalInc - totalExp,
        txnCount: expenses[0]?.count || 0,
        expenseChange: prevExp ? Math.round(((totalExp - prevExp) / prevExp) * 100) : 0,
        incomeChange: prevInc ? Math.round(((totalInc - prevInc) / prevInc) * 100) : 0,
        savingsRate: totalInc ? Math.round(((totalInc - totalExp) / totalInc) * 100) : 0,
        categoryBreakdown,
        activeGoals: goals,
      },
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ─── Reports Router ───────────────────────────────────────────────────────────
const reportsRouter = express.Router();
reportsRouter.use(protect);

reportsRouter.get('/yearly', async (req, res) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31, 23, 59, 59);

    const [expenses, income] = await Promise.all([
      Expense.aggregate([
        { $match: { user: req.user._id, date: { $gte: start, $lte: end } } },
        { $group: { _id: { $month: '$date' }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Income.aggregate([
        { $match: { user: req.user._id, date: { $gte: start, $lte: end } } },
        { $group: { _id: { $month: '$date' }, total: { $sum: '$amount' } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    // Fill all 12 months
    const byMonth = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      expenses: expenses.find(e => e._id === i + 1)?.total || 0,
      income: income.find(e => e._id === i + 1)?.total || 0,
    }));

    res.json({ success: true, data: byMonth });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = Object.assign(incomeRouter, {
  budgetRouter,
  goalsRouter,
  dashboardRouter,
  reportsRouter
});
