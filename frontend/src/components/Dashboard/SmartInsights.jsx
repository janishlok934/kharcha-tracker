// src/components/Dashboard/SmartInsights.jsx
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Lightbulb, Zap } from 'lucide-react';

const TIPS = [
  'Cook at home 3× a week to cut food spend by ~40%.',
  'Set up auto-investment on the 1st of each month.',
  'Cancel unused subscriptions — check your card statements.',
  'Use UPI cashback offers to save 1-2% on purchases.',
  'The 50/30/20 rule: 50% needs, 30% wants, 20% savings.',
  'Build a 3-month emergency fund before investing.',
  'Round up every purchase and save the difference.',
  'Use a credit card with rewards for regular expenses — pay in full monthly.',
];

function generateInsights(summary, catBreakdown) {
  const insights = [];
  if (!summary) return insights;

  const { totalExpenses, totalIncome, savingsRate, expenseChange } = summary;

  // Savings rate insight
  if (savingsRate >= 30) {
    insights.push({ icon: CheckCircle, color: 'var(--green)', bg: 'var(--green-soft)', title: 'Excellent savings!', desc: `You're saving ${savingsRate}% of your income. You're on track for strong financial health.` });
  } else if (savingsRate >= 20) {
    insights.push({ icon: CheckCircle, color: 'var(--green)', bg: 'var(--green-soft)', title: 'Good savings rate', desc: `${savingsRate}% savings rate meets the recommended minimum. Try pushing to 30%+ for faster wealth building.` });
  } else if (savingsRate > 0) {
    insights.push({ icon: AlertTriangle, color: 'var(--amber)', bg: 'var(--amber-soft)', title: 'Low savings rate', desc: `Only ${savingsRate}% saved this month. Target cutting discretionary spending to hit 20%.` });
  } else {
    insights.push({ icon: TrendingDown, color: 'var(--red)', bg: 'var(--red-soft)', title: 'Spending exceeds income', desc: 'Your expenses are higher than income this month. Review your biggest categories immediately.' });
  }

  // Expense trend
  if (expenseChange > 20) {
    insights.push({ icon: TrendingUp, color: 'var(--red)', bg: 'var(--red-soft)', title: `Spending up ${expenseChange}%`, desc: `Your expenses grew significantly vs last month. Check what changed — especially Food, Transport, and Shopping.` });
  } else if (expenseChange < -10) {
    insights.push({ icon: TrendingDown, color: 'var(--green)', bg: 'var(--green-soft)', title: `Spending down ${Math.abs(expenseChange)}%`, desc: 'Great discipline! You reduced spending compared to last month. Keep this momentum going.' });
  }

  // Category-specific
  if (catBreakdown?.length > 0) {
    const topCat = catBreakdown[0];
    const topPct = totalExpenses ? Math.round(topCat.total / totalExpenses * 100) : 0;
    if (topPct > 40) {
      insights.push({ icon: Zap, color: 'var(--amber)', bg: 'var(--amber-soft)', title: `${topCat._id} dominates spending`, desc: `${topCat._id} is ${topPct}% of your total spend. High concentration in one category is risky — look for reduction opportunities.` });
    }

    // Rent/Housing check
    const rent = catBreakdown.find(c => c._id === 'Rent');
    if (rent && totalIncome) {
      const rentPct = Math.round(rent.total / totalIncome * 100);
      if (rentPct > 40) {
        insights.push({ icon: AlertTriangle, color: 'var(--red)', bg: 'var(--red-soft)', title: 'High housing cost', desc: `Rent is ${rentPct}% of your income. Financial advisors recommend keeping housing under 30% of income.` });
      }
    }
  }

  // Random tip
  const tip = TIPS[new Date().getDate() % TIPS.length];
  insights.push({ icon: Lightbulb, color: 'var(--blue)', bg: 'var(--blue-soft)', title: 'Tip of the day', desc: tip });

  return insights.slice(0, 3);
}

export default function SmartInsights({ summary, catBreakdown }) {
  const insights = useMemo(() => generateInsights(summary, catBreakdown), [summary, catBreakdown]);

  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px,1fr))', gap:14, marginBottom:22 }}>
      {insights.map(({ icon: Icon, color, bg, title, desc }, i) => (
        <motion.div
          key={i}
          initial={{ opacity:0, y:12 }}
          animate={{ opacity:1, y:0 }}
          transition={{ delay: i * 0.08 }}
          className="insight-card"
        >
          <div className="insight-icon" style={{ background: bg, color }}>
            <Icon size={16} />
          </div>
          <div className="insight-text">
            <div className="title">{title}</div>
            <div className="desc">{desc}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
