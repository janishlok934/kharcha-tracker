// ─── Kharcha Backend Server ───────────────────────────────────────────────────
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes       = require('./routes/auth');
const expenseRoutes    = require('./routes/expenses');
const incomeRoutes     = require('./routes/income');
const budgetRoutes     = require('./routes/budget');
const goalRoutes       = require('./routes/goals');
const reportRoutes     = require('./routes/reports');
const dashboardRoutes  = require('./routes/dashboard');

const app = express();

// ─── Security & Middleware ───────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });
app.use('/api/', limiter);
app.use('/api/auth/', authLimiter);

console.log({
  authRoutes: typeof authRoutes,
  expenseRoutes: typeof expenseRoutes,
  incomeRoutes: typeof incomeRoutes,
  budgetRoutes: typeof budgetRoutes,
  goalRoutes: typeof goalRoutes,
  reportRoutes: typeof reportRoutes,
  dashboardRoutes: typeof dashboardRoutes,
});
// ─── Routes ─────────────────────────────────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/expenses',  expenseRoutes);
app.use('/api/income',    incomeRoutes);
app.use('/api/budget',    budgetRoutes);
app.use('/api/goals',     goalRoutes);
app.use('/api/reports',   reportRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// ─── DB + Start ──────────────────────────────────────────────────────────────
async function startServer() {
  try {
    let mongoUri = process.env.MONGODB_URI;
    if (process.env.NODE_ENV === 'development') {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
      console.log('✅ In-memory MongoDB started');
    }
    
    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB connected to', mongoUri);
    
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('❌ Server startup error:', err.message);
    process.exit(1);
  }
}

startServer();

module.exports = app;
