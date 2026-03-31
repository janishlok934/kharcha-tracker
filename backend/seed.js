// Seed script — run with: node seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Expense = require('./models/Expense');
const { Income, Budget, Goal } = require('./models/Income');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([User.deleteMany(), Expense.deleteMany(), Income.deleteMany(), Budget.deleteMany(), Goal.deleteMany()]);
  console.log('Cleared existing data');

  // Create user
  const user = await User.create({
    name: 'Arjun Rao',
    email: 'arjun@demo.com',
    password: 'password123',
    currency: 'INR',
  });

  const uid = user._id;
  const now = new Date();
  const m = now.getMonth();
  const y = now.getFullYear();

  // Expenses for current month
  const expenses = [
    { user: uid, amount: 680, description: 'Swiggy Dinner', category: 'Food', date: new Date(y,m,31), paymentMethod: 'UPI' },
    { user: uid, amount: 120, description: 'Rapido Ride', category: 'Transport', date: new Date(y,m,30), paymentMethod: 'UPI' },
    { user: uid, amount: 2340, description: 'Amazon Order – Headphones', category: 'Shopping', date: new Date(y,m,29), paymentMethod: 'Card', notes: 'Sony WH-1000XM4' },
    { user: uid, amount: 649, description: 'Netflix Subscription', category: 'Entertainment', date: new Date(y,m,28), paymentMethod: 'Card', isRecurring: true, recurringType: 'monthly' },
    { user: uid, amount: 1450, description: 'BESCOM Electricity Bill', category: 'Bills', date: new Date(y,m,27), paymentMethod: 'UPI' },
    { user: uid, amount: 380, description: 'Zomato Lunch', category: 'Food', date: new Date(y,m,26), paymentMethod: 'UPI' },
    { user: uid, amount: 2000, description: 'Cult.fit Membership', category: 'Health', date: new Date(y,m,25), paymentMethod: 'UPI', isRecurring: true, recurringType: 'monthly' },
    { user: uid, amount: 1500, description: 'Petrol', category: 'Transport', date: new Date(y,m,24), paymentMethod: 'Cash' },
    { user: uid, amount: 18000, description: 'House Rent – March', category: 'Rent', date: new Date(y,m,1), paymentMethod: 'NetBanking', isRecurring: true, recurringType: 'monthly' },
    { user: uid, amount: 2200, description: 'BigBasket Grocery', category: 'Food', date: new Date(y,m,22), paymentMethod: 'UPI' },
    { user: uid, amount: 560, description: 'PVR Movie Tickets', category: 'Entertainment', date: new Date(y,m,20), paymentMethod: 'Card', notes: 'Dune 2 IMAX' },
    { user: uid, amount: 800, description: 'Doctor Visit', category: 'Health', date: new Date(y,m,18), paymentMethod: 'Cash' },
    { user: uid, amount: 340, description: 'Starbucks Coffee', category: 'Food', date: new Date(y,m,17), paymentMethod: 'Card' },
    { user: uid, amount: 3200, description: 'Myntra Shopping', category: 'Shopping', date: new Date(y,m,15), paymentMethod: 'Card', notes: 'Casual clothes' },
    { user: uid, amount: 450, description: 'Inox Weekend', category: 'Entertainment', date: new Date(y,m,14), paymentMethod: 'UPI' },
    { user: uid, amount: 890, description: 'Dominos Pizza', category: 'Food', date: new Date(y,m,12), paymentMethod: 'UPI' },
    { user: uid, amount: 299, description: 'Spotify Premium', category: 'Entertainment', date: new Date(y,m,10), paymentMethod: 'Card', isRecurring: true, recurringType: 'monthly' },
    { user: uid, amount: 1200, description: 'Bus pass renewal', category: 'Transport', date: new Date(y,m,5), paymentMethod: 'Cash' },
    { user: uid, amount: 600, description: 'Online course', category: 'Education', date: new Date(y,m,8), paymentMethod: 'Card' },
    { user: uid, amount: 420, description: 'Pharmacy – medicines', category: 'Health', date: new Date(y,m,6), paymentMethod: 'Cash' },
  ];

  // Income
  const income = [
    { user: uid, amount: 85000, source: 'TCS – March Salary', category: 'Salary', date: new Date(y,m,1), paymentMethod: 'NetBanking', isRecurring: true, recurringType: 'monthly' },
    { user: uid, amount: 25000, source: 'Freelance – React Project', category: 'Freelance', date: new Date(y,m,15), paymentMethod: 'UPI' },
  ];

  // Budget
  const budget = {
    user: uid, month: m + 1, year: y,
    categories: [
      { name: 'Food', limit: 8000, alertAt: 80 },
      { name: 'Transport', limit: 4000, alertAt: 80 },
      { name: 'Shopping', limit: 5000, alertAt: 80 },
      { name: 'Bills', limit: 3000, alertAt: 80 },
      { name: 'Health', limit: 3000, alertAt: 80 },
      { name: 'Entertainment', limit: 2000, alertAt: 80 },
      { name: 'Rent', limit: 20000, alertAt: 95 },
    ],
  };

  // Goals
  const goals = [
    { user: uid, name: 'New Laptop', emoji: '💻', targetAmount: 80000, currentAmount: 52000, deadline: new Date(y, 5, 30) },
    { user: uid, name: 'Goa Trip', emoji: '🏖️', targetAmount: 30000, currentAmount: 18500, deadline: new Date(y, 4, 15) },
    { user: uid, name: 'Emergency Fund', emoji: '🛡️', targetAmount: 150000, currentAmount: 95000, deadline: new Date(y, 11, 31) },
  ];

  await Promise.all([
    Expense.insertMany(expenses),
    Income.insertMany(income),
    Budget.create(budget),
    Goal.insertMany(goals),
  ]);

  console.log('✅ Seed complete!');
  console.log('   User: arjun@demo.com / password123');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
