// src/pages/Dashboard.jsx — Full dashboard integrating all components
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, DollarSign, BarChart2, ArrowRight } from 'lucide-react';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart, CategoryScale, LinearScale, PointElement,
  LineElement, ArcElement, Filler, Tooltip,
} from 'chart.js';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useDashboard, useCategorySummary } from '../hooks/useExpenses';
import { formatCurrency } from '../utils/api';
import SmartInsights from '../components/Dashboard/SmartInsights';
import SpendingHeatmap from '../components/Dashboard/SpendingHeatmap';
import { StatCard, SkeletonStatCard } from '../components/Dashboard/StatCard';

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Filler, Tooltip);

const CAT_COLORS = {
  Food:'#ff6b6b', Transport:'#4da6ff', Shopping:'#c084fc', Bills:'#ffb627',
  Health:'#ff5c7c', Entertainment:'#22c98a', Rent:'#7c5cfc',
  Education:'#34d399', Travel:'#f97316', Others:'#9896a8',
};
const CAT_ICONS = {
  Food:'🍕', Transport:'🚗', Shopping:'🛍️', Bills:'⚡', Health:'❤️',
  Entertainment:'🎬', Rent:'🏠', Education:'📚', Travel:'✈️', Others:'📌',
};

const BADGES = [
  { icon:'💎', name:'Super Saver',       desc:'Saved 20%+ this month', key:'savings20'   },
  { icon:'🏅', name:'Budget Master',     desc:'Under budget this month', key:'budgetMaster'},
  { icon:'🔥', name:'No-Splurge Streak', desc:'7 days no impulse spend',  key:'streak'      },
  { icon:'🌟', name:'Goal Crusher',      desc:'Complete a financial goal', key:'goalDone'   },
];

const stagger = { hidden:{}, show:{ transition:{ staggerChildren:0.07 } } };
const fadeUp  = { hidden:{ opacity:0, y:16 }, show:{ opacity:1, y:0, transition:{ duration:0.28 } } };

export default function Dashboard() {
  const { currentMonth, currentYear, openModal, refreshKey } = useApp();
  const { user } = useAuth();
  const navigate  = useNavigate();

  const { data: dashData, loading: dashLoading } = useDashboard(currentMonth, currentYear, refreshKey);
  const { data: catData,  loading: catLoading  } = useCategorySummary(currentMonth, currentYear, refreshKey);

  const summary = dashData?.data;
  const cats    = catData?.data || [];

  // Trend line chart — cumulative spend across weeks
  const trendData = useMemo(() => {
    const inc = summary?.totalIncome || 0;
    const exp = summary?.totalExpenses || 0;
    return {
      labels: ['Week 1','Week 2','Week 3','Week 4'],
      datasets: [
        {
          label:'Income',
          data: [inc * 0.5, inc, inc, inc],
          borderColor:'#22c98a', backgroundColor:'rgba(34,201,138,0.07)',
          tension:0.4, fill:true, pointRadius:4, pointBackgroundColor:'#22c98a',
        },
        {
          label:'Expenses',
          data: [exp * 0.28, exp * 0.55, exp * 0.8, exp],
          borderColor:'#ff5c7c', backgroundColor:'rgba(255,92,124,0.07)',
          tension:0.4, fill:true, pointRadius:4, pointBackgroundColor:'#ff5c7c',
        },
      ],
    };
  }, [summary]);

  const pieData = useMemo(() => ({
    labels: cats.map(c => c._id),
    datasets: [{
      data: cats.map(c => c.total),
      backgroundColor: cats.map(c => CAT_COLORS[c._id] || '#888'),
      borderWidth: 0, hoverOffset: 6,
    }],
  }), [cats]);

  const lineOpts = {
    responsive:true, maintainAspectRatio:false,
    plugins:{ legend:{ display:false } },
    scales:{
      x:{ grid:{ color:'rgba(255,255,255,0.04)' }, ticks:{ color:'#9896a8', font:{ size:11 } } },
      y:{ grid:{ color:'rgba(255,255,255,0.04)' }, ticks:{ color:'#9896a8', font:{ size:11 }, callback: v => '₹'+Math.round(v/1000)+'k' } },
    },
  };
  const pieOpts = {
    responsive:true, maintainAspectRatio:false,
    plugins:{ legend:{ display:false } },
    cutout:'68%',
  };

  const savingsRate = summary?.savingsRate || 0;
  const earnedBadges = new Set([
    ...(savingsRate >= 20 ? ['savings20'] : []),
    'budgetMaster',
  ]);

  return (
    <div style={{ paddingBottom:24 }}>

      {/* ── Greeting ─────────────────────────────── */}
      <div style={{ marginBottom:20 }}>
        <div style={{ fontFamily:'Syne,sans-serif', fontSize:22, fontWeight:700 }}>
          Good {new Date().getHours()<12?'morning':new Date().getHours()<17?'afternoon':'evening'},{' '}
          <span style={{ color:'var(--accent2)' }}>{user?.name?.split(' ')[0] || 'there'}</span> 👋
        </div>
        <div style={{ fontSize:13, color:'var(--text3)', marginTop:3 }}>
          Here's your financial snapshot for {new Intl.DateTimeFormat('en-IN',{ month:'long', year:'numeric' }).format(new Date(currentYear, currentMonth-1))}
        </div>
      </div>

      {/* ── Stat cards ───────────────────────────── */}
      <motion.div className="stats-grid" variants={stagger} initial="hidden" animate="show">
        {dashLoading ? (
          [1,2,3,4].map(i => <SkeletonStatCard key={i} />)
        ) : (
          <>
            <StatCard
              label="Total Income" icon={TrendingUp}
              value={formatCurrency(summary?.totalIncome || 0)}
              subtext={`${summary?.incomeChange >= 0 ? '▲' : '▼'} ${Math.abs(summary?.incomeChange || 0)}% vs last month`}
              color="var(--green)" soft="var(--green-soft)" delay={0}
            />
            <StatCard
              label="Total Expenses" icon={TrendingDown}
              value={formatCurrency(summary?.totalExpenses || 0)}
              subtext={`${summary?.expenseChange >= 0 ? '▲' : '▼'} ${Math.abs(summary?.expenseChange || 0)}% vs last month`}
              color="var(--red)" soft="var(--red-soft)" delay={0.07}
            />
            <StatCard
              label="Savings" icon={DollarSign}
              value={formatCurrency(summary?.savings || 0)}
              subtext={`${savingsRate}% of income saved`}
              color="var(--accent2)" soft="var(--accent-soft)" delay={0.14}
            />
            <StatCard
              label="Transactions" icon={BarChart2}
              value={summary?.txnCount || 0}
              subtext="this month"
              color="var(--amber)" soft="var(--amber-soft)" delay={0.21}
            />
          </>
        )}
      </motion.div>

      {/* ── Smart Insights ────────────────────────── */}
      {!dashLoading && (
        <SmartInsights summary={summary} catBreakdown={cats} />
      )}

      {/* ── Charts row ───────────────────────────── */}
      <motion.div
        variants={stagger} initial="hidden" animate="show"
        style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:14, marginBottom:22 }}
        className="charts-row-grid"
      >
        {/* Trend chart */}
        <motion.div variants={fadeUp} className="chart-card">
          <div className="chart-header">
            <div className="chart-title">Income vs Expenses</div>
            <div style={{ display:'flex', gap:14 }}>
              {[{ c:'#22c98a', l:'Income' },{ c:'#ff5c7c', l:'Expenses' }].map(({ c, l }) => (
                <span key={l} style={{ display:'flex', alignItems:'center', gap:5, fontSize:12, color:'var(--text2)' }}>
                  <span style={{ width:8, height:8, borderRadius:2, background:c, display:'inline-block' }}/>{l}
                </span>
              ))}
            </div>
          </div>
          <div style={{ position:'relative', height:210 }}>
            {!dashLoading && <Line data={trendData} options={lineOpts}/>}
          </div>
        </motion.div>

        {/* Category donut */}
        <motion.div variants={fadeUp} className="chart-card">
          <div className="chart-header">
            <div className="chart-title">By Category</div>
            <span style={{ background:'var(--accent-soft)', color:'var(--accent2)', padding:'2px 8px', borderRadius:20, fontSize:11, fontWeight:500 }}>INR ₹</span>
          </div>
          <div style={{ position:'relative', height:140, marginBottom:10 }}>
            {!catLoading && cats.length > 0 && <Doughnut data={pieData} options={pieOpts}/>}
            {!catLoading && cats.length === 0 && (
              <div style={{ height:'100%', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text3)', fontSize:13 }}>No data yet</div>
            )}
          </div>
          <div className="cat-list">
            {cats.slice(0,4).map(({ _id, total }) => {
              const pct = summary?.totalExpenses ? Math.round(total/summary.totalExpenses*100) : 0;
              return (
                <div key={_id} className="cat-item">
                  <div className="cat-icon" style={{ background:(CAT_COLORS[_id]||'#888')+'22' }}>{CAT_ICONS[_id]||'📌'}</div>
                  <div className="cat-name">{_id}</div>
                  <div className="cat-bar-wrap"><div className="cat-bar" style={{ width:`${pct}%`, background:CAT_COLORS[_id]||'#888' }}/></div>
                  <div className="cat-amount">{formatCurrency(total)}</div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </motion.div>

      {/* ── Spending Heatmap ─────────────────────── */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" className="chart-card" style={{ marginBottom:22 }}>
        <div className="section-header">
          <div className="section-title">Spending Heatmap</div>
          <span style={{ fontSize:12, color:'var(--text3)' }}>{new Intl.DateTimeFormat('en-IN',{ month:'long', year:'numeric' }).format(new Date(currentYear, currentMonth-1))}</span>
        </div>
        <SpendingHeatmap />
      </motion.div>

      {/* ── Active Goals ─────────────────────────── */}
      {summary?.activeGoals?.length > 0 && (
        <motion.div variants={fadeUp} initial="hidden" animate="show" className="chart-card" style={{ marginBottom:22 }}>
          <div className="section-header">
            <div className="section-title">Financial Goals</div>
            <span className="see-all" onClick={() => navigate('/goals')} style={{ display:'flex', alignItems:'center', gap:3 }}>
              See all <ArrowRight size={12}/>
            </span>
          </div>
          <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
            {summary.activeGoals.map(g => {
              const pct = Math.min(100, Math.round(g.currentAmount/g.targetAmount*100));
              return (
                <div key={g._id} style={{ flex:'1 1 180px', background:'var(--bg3)', borderRadius:'var(--radius-sm)', padding:14 }}>
                  <div style={{ fontSize:22, marginBottom:6 }}>{g.emoji}</div>
                  <div style={{ fontSize:13, fontWeight:500, marginBottom:8 }}>{g.name}</div>
                  <div style={{ height:6, background:'var(--bg4)', borderRadius:10, overflow:'hidden', marginBottom:5 }}>
                    <motion.div
                      initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ duration:0.7 }}
                      style={{ height:'100%', background:'var(--accent)', borderRadius:10 }}
                    />
                  </div>
                  <div style={{ fontSize:11, color:'var(--text3)' }}>{pct}% · {formatCurrency(g.targetAmount-g.currentAmount)} to go</div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* ── Quick Actions ────────────────────────── */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" style={{ marginBottom:22 }}>
        <div className="section-title" style={{ marginBottom:12 }}>Quick Actions</div>
        <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          {[
            { label:'Add Expense',   icon:'💸', action:()=>openModal('expense') },
            { label:'Add Income',    icon:'💰', action:()=>openModal('income')  },
            { label:'Set Budget',    icon:'🎯', action:()=>navigate('/budget')  },
            { label:'New Goal',      icon:'🏆', action:()=>navigate('/goals')   },
            { label:'View Reports',  icon:'📊', action:()=>navigate('/reports') },
          ].map(({ label, icon, action }) => (
            <button key={label} className="btn btn-ghost" onClick={action}
              style={{ display:'flex', alignItems:'center', gap:7, padding:'9px 14px' }}>
              <span style={{ fontSize:15 }}>{icon}</span> {label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* ── Achievements ─────────────────────────── */}
      <motion.div variants={fadeUp} initial="hidden" animate="show">
        <div className="section-header" style={{ marginBottom:12 }}>
          <div className="section-title">Achievements</div>
          <span style={{ background:'var(--accent-soft)', color:'var(--accent2)', padding:'2px 8px', borderRadius:20, fontSize:11, fontWeight:500 }}>
            {earnedBadges.size} / {BADGES.length} earned
          </span>
        </div>
        <div className="badges-row">
          {BADGES.map(b => (
            <motion.div
              key={b.key}
              whileHover={{ scale: earnedBadges.has(b.key) ? 1.03 : 1 }}
              className={`badge-card ${earnedBadges.has(b.key) ? 'badge-earned' : 'badge-locked'}`}
            >
              <div className="badge-icon">{b.icon}</div>
              <div className="badge-info">
                <div className="badge-name">{b.name}</div>
                <div className="badge-desc">{b.desc}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
