# Kharcha 💰 — Personal Expense Tracker

> A beautiful, full-stack fintech-grade expense tracker for home/personal use.
> Built with React, Node.js, Express, and MongoDB.

---

## ✨ Features

- 🔐 **JWT Authentication** — Signup, Login, protected routes
- 💸 **Expense Management** — Add/Edit/Delete with auto-categorization
- 💼 **Income Tracking** — Multiple income sources
- 📊 **Interactive Dashboard** — Charts, stats, heatmap
- 🎯 **Budget Tracking** — Set limits, get alerts
- 🏆 **Financial Goals** — Track savings progress
- 🤖 **Smart Insights** — AI-like spending analysis
- 📁 **Reports** — Monthly & yearly summaries, PDF/CSV export
- 👨‍👩‍👧 **Family Mode** — Multi-user household tracking
- 🎮 **Gamification** — Badges and achievements
- 🌙 **Dark/Light Mode** — Full theme support
- 📱 **Mobile-First PWA** — Responsive across all devices

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### 1. Clone the project

```bash
git clone <your-repo>
cd kharcha
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/kharcha
JWT_SECRET=change_this_to_a_long_random_string_in_production
JWT_EXPIRES_IN=30d
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

```bash
# Seed demo data (creates user + sample transactions)
node seed.js

# Start server
npm run dev
```

Backend runs at: `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend runs at: `http://localhost:3000`

### 4. Demo Login
```
Email:    arjun@demo.com
Password: password123
```

---

## 📁 Project Structure

```
kharcha/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (auth, preferences)
│   │   ├── Expense.js       # Expense schema with indexes
│   │   └── Income.js        # Income, Budget, Goal schemas
│   ├── routes/
│   │   ├── auth.js          # /api/auth (signup, login, me)
│   │   ├── expenses.js      # /api/expenses (CRUD + summary)
│   │   ├── income.js        # /api/income
│   │   ├── budget.js        # /api/budget
│   │   ├── goals.js         # /api/goals
│   │   ├── dashboard.js     # /api/dashboard
│   │   └── reports.js       # /api/reports
│   ├── middleware/
│   │   └── auth.js          # JWT protect middleware
│   ├── server.js            # Express app entry point
│   ├── seed.js              # Demo data seeder
│   └── package.json
│
└── frontend/
    └── src/
        ├── context/
        │   ├── AuthContext.jsx   # User auth state
        │   └── AppContext.jsx    # Theme, month, modal state
        ├── hooks/
        │   └── useExpenses.js    # Data fetching hooks
        ├── utils/
        │   └── api.js            # Axios API client
        ├── components/
        │   ├── Layout/
        │   │   └── Layout.jsx    # Sidebar, topbar, nav
        │   └── Expenses/
        │       └── AddTransactionModal.jsx
        ├── pages/
        │   ├── Dashboard.jsx     # Main dashboard
        │   ├── Expenses.jsx      # Expense list + filter
        │   ├── Income.jsx        # Income tracking
        │   ├── Budget.jsx        # Budget progress
        │   ├── Goals.jsx         # Financial goals
        │   ├── Reports.jsx       # Yearly reports
        │   ├── Family.jsx        # Family sharing
        │   ├── Login.jsx
        │   └── Signup.jsx
        ├── App.jsx               # Router + providers
        ├── index.js
        └── index.css             # Global styles + CSS vars
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/login` | Login → JWT |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/change-password` | Change password |

### Expenses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/expenses?month=3&year=2026` | List with filters |
| POST | `/api/expenses` | Create expense |
| PUT | `/api/expenses/:id` | Update expense |
| DELETE | `/api/expenses/:id` | Delete expense |
| GET | `/api/expenses/summary` | Category totals |
| GET | `/api/expenses/daily-trend` | For heatmap |

### Income / Budget / Goals / Dashboard / Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/income` | Income CRUD |
| GET/PUT | `/api/budget` | Monthly budgets |
| GET/POST | `/api/goals` | Financial goals |
| POST | `/api/goals/:id/contribute` | Add to goal |
| GET | `/api/dashboard?month=3&year=2026` | Dashboard stats |
| GET | `/api/reports/yearly?year=2026` | Yearly overview |

---

## 🌍 Deploy

### Backend → Render.com
1. Connect your GitHub repo
2. Set `Build Command`: `npm install`
3. Set `Start Command`: `node server.js`
4. Add environment variables from `.env.example`
5. Use MongoDB Atlas connection string

### Frontend → Vercel
1. Import project from GitHub
2. Set `Root Directory` to `frontend`
3. Add `REACT_APP_API_URL=https://your-render-backend.onrender.com/api`
4. Deploy!

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Framer Motion |
| Styling | Tailwind CSS + CSS Variables |
| Charts | Chart.js + react-chartjs-2 |
| State | Context API + Custom Hooks |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Security | Helmet, express-rate-limit, express-validator |
| Toasts | react-hot-toast |

---

## 🎨 Design System

- **Fonts**: Syne (display/headings) + DM Sans (body)
- **Primary**: `#7c5cfc` (Purple accent)
- **Dark theme**: `#0a0a0f` background
- **Light theme**: `#f5f4ff` background
- **Components**: Custom CSS variables, smooth transitions

---

Made with ❤️ for Indian personal finance management.
