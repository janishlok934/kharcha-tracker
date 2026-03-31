// src/pages/Reports.jsx
import React from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import { Download, FileText, TrendingUp, TrendingDown, DollarSign, BarChart2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useYearlyReport } from '../hooks/useExpenses';
import { formatCurrency } from '../utils/api';
import { exportToCSV, exportToPDF } from '../utils/export';

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS_FULL  = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function Reports() {
  const { currentYear, currentMonth, refreshKey } = useApp();
  const { user } = useAuth();
  const { data, loading } = useYearlyReport(currentYear, refreshKey);
  const months = data?.data || [];

  const totalIncome   = months.reduce((s,m) => s + m.income, 0);
  const totalExpenses = months.reduce((s,m) => s + m.expenses, 0);
  const totalSavings  = totalIncome - totalExpenses;
  const avgMonthly    = Math.round(totalExpenses / 12);
  const bestMonth     = months.reduce((best, m, i) => (m.income - m.expenses) > (best.savings ?? -Infinity) ? { ...m, index:i, savings: m.income - m.expenses } : best, {});

  const chartData = {
    labels: MONTHS_SHORT,
    datasets: [
      { label:'Income',   data:months.map(m=>m.income),   backgroundColor:'rgba(34,201,138,0.55)',  borderRadius:6 },
      { label:'Expenses', data:months.map(m=>m.expenses), backgroundColor:'rgba(255,92,124,0.55)', borderRadius:6 },
    ],
  };
  const chartOptions = {
    responsive:true, maintainAspectRatio:false,
    plugins:{ legend:{ labels:{ color:'#9896a8', font:{ size:12 }, boxWidth:10 } } },
    scales:{
      x:{ grid:{ display:false }, ticks:{ color:'#9896a8', font:{size:11} } },
      y:{ grid:{ color:'rgba(255,255,255,0.04)' }, ticks:{ color:'#9896a8', callback:v=>'₹'+Math.round(v/1000)+'k' } },
    },
  };

  const handleExportCSV = () => {
    const txns = months.flatMap((m, i) => [
      { date:new Date(currentYear,i,1), description:'Income', category:'Salary', amount:m.income, type:'income', paymentMethod:'NetBanking', notes:'' },
      { date:new Date(currentYear,i,28), description:'Expenses', category:'Others', amount:m.expenses, type:'expense', paymentMethod:'Various', notes:'' },
    ]);
    exportToCSV(txns, `kharcha-${currentYear}.csv`);
    toast.success('CSV downloaded!');
  };

  const handleExportPDF = () => {
    const txns = months.flatMap((m, i) => [
      { date:new Date(currentYear,i,1), description:'Monthly Income', category:'Salary', amount:m.income, type:'income' },
      { date:new Date(currentYear,i,28), description:'Monthly Expenses', category:'Others', amount:m.expenses, type:'expense' },
    ]);
    exportToPDF({ transactions:txns, summary:{ totalIncome, totalExpenses, savings:totalSavings }, month:currentMonth, year:currentYear, userName:user?.name });
    toast.success('PDF report opened!');
  };

  return (
    <div>
      <div className="stats-grid" style={{ marginBottom:22 }}>
        {[
          { label:'Yearly Income',     value:formatCurrency(totalIncome),   color:'var(--green)',   icon:TrendingUp   },
          { label:'Yearly Expenses',   value:formatCurrency(totalExpenses), color:'var(--red)',     icon:TrendingDown },
          { label:'Net Savings',       value:formatCurrency(totalSavings),  color:'var(--accent2)', icon:DollarSign   },
          { label:'Avg Monthly Spend', value:formatCurrency(avgMonthly),    color:'var(--amber)',   icon:BarChart2    },
        ].map(({ label, value, color, icon:Icon }) => (
          <div key={label} className="stat-card">
            <div className="stat-label"><div className="stat-icon" style={{ background:`${color}22`,color }}><Icon size={12}/></div>{label}</div>
            <div className="stat-value" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      {bestMonth.index !== undefined && (
        <div style={{ background:'var(--green-soft)', border:'1px solid rgba(34,201,138,0.2)', borderRadius:'var(--radius)', padding:'14px 18px', marginBottom:18, display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ fontSize:24 }}>🏆</div>
          <div>
            <div style={{ fontSize:14, fontWeight:500 }}>Best month: {MONTHS_FULL[bestMonth.index]}</div>
            <div style={{ fontSize:12, color:'var(--text3)' }}>Saved {formatCurrency(bestMonth.savings||0)} — highest this year!</div>
          </div>
        </div>
      )}

      <div className="chart-card" style={{ marginBottom:22 }}>
        <div className="chart-header"><div className="chart-title">Income vs Expenses — {currentYear}</div></div>
        {loading
          ? <div style={{ height:280, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text3)' }}>Loading...</div>
          : <div style={{ position:'relative', height:280 }}><Bar data={chartData} options={chartOptions}/></div>}
      </div>

      <div className="chart-card" style={{ marginBottom:22, overflowX:'auto' }}>
        <div className="chart-title" style={{ marginBottom:16 }}>Monthly Breakdown</div>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13, minWidth:460 }}>
          <thead>
            <tr style={{ borderBottom:'1px solid var(--border)' }}>
              {['Month','Income','Expenses','Savings','Rate'].map(h=>(
                <th key={h} style={{ padding:'8px 12px', textAlign:h==='Month'?'left':'right', color:'var(--text3)', fontWeight:500, fontSize:11, textTransform:'uppercase' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {months.map((m,i)=>{
              const savings=m.income-m.expenses;
              const rate=m.income?Math.round(savings/m.income*100):0;
              return (
                <tr key={i} style={{ borderBottom:'1px solid var(--border)' }}
                  onMouseEnter={e=>e.currentTarget.style.background='var(--bg3)'}
                  onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                  <td style={{ padding:'9px 12px', fontWeight:500 }}>{MONTHS_FULL[i]}</td>
                  <td style={{ padding:'9px 12px', textAlign:'right', color:'var(--green)', fontWeight:500 }}>{formatCurrency(m.income)}</td>
                  <td style={{ padding:'9px 12px', textAlign:'right', color:'var(--red)', fontWeight:500 }}>{formatCurrency(m.expenses)}</td>
                  <td style={{ padding:'9px 12px', textAlign:'right', color:savings>=0?'var(--accent2)':'var(--red)', fontWeight:500 }}>{formatCurrency(Math.abs(savings))}</td>
                  <td style={{ padding:'9px 12px', textAlign:'right', color:rate>=20?'var(--green)':rate>0?'var(--amber)':'var(--red)' }}>{rate}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
        <button className="btn btn-primary" onClick={handleExportPDF}><FileText size={14}/> Download PDF</button>
        <button className="btn btn-ghost" onClick={handleExportCSV}><Download size={14}/> Export CSV</button>
      </div>
    </div>
  );
}

export function Family() {
  const members = [
    { name:'Arjun Rao', email:'arjun@demo.com', spent:29219, role:'Admin', initials:'AR' },
    { name:'Priya Rao', email:'priya@demo.com', spent:14500, role:'Member', initials:'PR' },
  ];
  return (
    <div>
      <div className="chart-card" style={{ marginBottom:18 }}>
        <div className="chart-title" style={{ marginBottom:14 }}>Family Members</div>
        {members.map((m,i)=>(
          <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 14px', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', marginBottom:8 }}>
            <div style={{ width:38, height:38, borderRadius:'50%', background:'linear-gradient(135deg,var(--accent),#c084fc)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:700, color:'white' }}>{m.initials}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:14, fontWeight:500 }}>{m.name}</div>
              <div style={{ fontSize:12, color:'var(--text3)', display:'flex', gap:6 }}><span style={{ background:'var(--bg3)', borderRadius:4, padding:'1px 6px' }}>{m.role}</span><span>{m.email}</span></div>
            </div>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontFamily:'Syne,sans-serif', fontSize:14, fontWeight:600, color:'var(--red)' }}>₹{m.spent.toLocaleString('en-IN')}</div>
              <div style={{ fontSize:11, color:'var(--text3)' }}>this month</div>
            </div>
          </div>
        ))}
        <button className="btn btn-ghost" style={{ marginTop:8 }} onClick={()=>toast.success('Invite sent!')}>+ Invite Member</button>
      </div>
      <div className="chart-card">
        <div className="chart-title" style={{ marginBottom:10 }}>Shared Expense Splitting</div>
        <div style={{ color:'var(--text3)', fontSize:13, lineHeight:1.7 }}>Split bills equally or by custom ratio. Track shared expenses across household members. Coming in v2!</div>
      </div>
    </div>
  );
}
