// src/components/Dashboard/SpendingHeatmap.jsx
import React, { useEffect, useState } from 'react';
import { expensesAPI } from '../../utils/api';
import { useApp } from '../../context/AppContext';

const INTENSITY_COLORS_DARK = [
  'rgba(255,255,255,0.04)',  // 0 — no spend
  'rgba(124,92,252,0.18)',   // 1 — very low
  'rgba(124,92,252,0.38)',   // 2 — low
  'rgba(124,92,252,0.60)',   // 3 — medium
  'rgba(124,92,252,0.82)',   // 4 — high
  '#7c5cfc',                  // 5 — very high
];
const INTENSITY_COLORS_LIGHT = [
  'rgba(0,0,0,0.05)',
  'rgba(108,71,250,0.12)',
  'rgba(108,71,250,0.28)',
  'rgba(108,71,250,0.48)',
  'rgba(108,71,250,0.68)',
  '#6c47fa',
];

function getIntensityLevel(amount, max) {
  if (!amount || !max) return 0;
  const ratio = amount / max;
  if (ratio < 0.1) return 1;
  if (ratio < 0.3) return 2;
  if (ratio < 0.5) return 3;
  if (ratio < 0.75) return 4;
  return 5;
}

export default function SpendingHeatmap() {
  const { currentMonth, currentYear, refreshKey } = useApp();
  const [dailyData, setDailyData] = useState({});
  const [loading, setLoading]     = useState(true);
  const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
  const COLORS = isDark ? INTENSITY_COLORS_DARK : INTENSITY_COLORS_LIGHT;

  useEffect(() => {
    setLoading(true);
    expensesAPI.dailyTrend({ month: currentMonth, year: currentYear })
      .then(res => {
        const map = {};
        (res.data.data || []).forEach(d => { map[d._id] = d.total; });
        setDailyData(map);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [currentMonth, currentYear, refreshKey]);

  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
  // Day of week the 1st falls on (0=Sun)
  const firstDOW   = new Date(currentYear, currentMonth - 1, 1).getDay();
  const maxSpend   = Math.max(...Object.values(dailyData), 1);

  // Build weeks × 7 grid
  const totalCells = Math.ceil((daysInMonth + firstDOW) / 7) * 7;
  const cells = Array.from({ length: totalCells }, (_, i) => {
    const day = i - firstDOW + 1;
    return day >= 1 && day <= daysInMonth ? day : null;
  });
  const weeks = [];
  for (let w = 0; w < cells.length / 7; w++) {
    weeks.push(cells.slice(w * 7, w * 7 + 7));
  }

  const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  if (loading) {
    return (
      <div style={{ display:'flex', gap:3 }}>
        {Array.from({ length: 5 }, (_, w) => (
          <div key={w} style={{ display:'flex', flexDirection:'column', gap:3 }}>
            {Array.from({ length: 7 }, (_, d) => (
              <div key={d} className="skeleton" style={{ width:14, height:14, borderRadius:3 }} />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div style={{ display:'flex', alignItems:'flex-start', gap:6 }}>
        {/* Day labels */}
        <div style={{ display:'flex', flexDirection:'column', gap:3, paddingTop:20 }}>
          {DAY_LABELS.map((d, i) => (
            <div key={d} style={{ height:14, fontSize:9, color:'var(--text3)', display:'flex', alignItems:'center', opacity: i % 2 === 0 ? 1 : 0 }}>
              {d}
            </div>
          ))}
        </div>

        {/* Grid */}
        <div style={{ flex:1, overflowX:'auto' }}>
          {/* Month label row would go here for multi-month */}
          <div style={{ display:'flex', gap:3 }}>
            {weeks.map((week, wi) => (
              <div key={wi} style={{ display:'flex', flexDirection:'column', gap:3 }}>
                {/* Week number label */}
                <div style={{ height:16, fontSize:9, color:'var(--text3)', textAlign:'center' }}>
                  {wi === 0 ? '1' : wi * 7 - firstDOW + 2 <= daysInMonth ? wi * 7 - firstDOW + 2 : ''}
                </div>
                {week.map((day, di) => {
                  const amount  = day ? (dailyData[day] || 0) : 0;
                  const level   = day ? getIntensityLevel(amount, maxSpend) : 0;
                  const color   = day ? COLORS[level] : 'transparent';
                  return (
                    <div
                      key={di}
                      title={day ? `${currentYear}-${String(currentMonth).padStart(2,'0')}-${String(day).padStart(2,'0')}: ${amount ? '₹' + amount.toLocaleString('en-IN') : 'No expenses'}` : ''}
                      style={{
                        width: 14, height: 14, borderRadius: 3,
                        background: color,
                        border: day ? '1px solid rgba(255,255,255,0.04)' : 'none',
                        cursor: day ? 'pointer' : 'default',
                        transition: 'transform 0.1s',
                      }}
                      onMouseEnter={e => { if(day) e.target.style.transform='scale(1.3)'; }}
                      onMouseLeave={e => { e.target.style.transform='scale(1)'; }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div style={{ display:'flex', flexDirection:'column', gap:3, paddingTop:20, paddingLeft:8 }}>
          <div style={{ fontSize:9, color:'var(--text3)', marginBottom:2 }}>Less</div>
          {COLORS.map((c, i) => (
            <div key={i} style={{ width:14, height:14, borderRadius:3, background:c, border:'1px solid rgba(255,255,255,0.04)' }} />
          ))}
          <div style={{ fontSize:9, color:'var(--text3)', marginTop:2 }}>More</div>
        </div>
      </div>

      {/* Summary row */}
      <div style={{ display:'flex', gap:16, marginTop:12, flexWrap:'wrap' }}>
        <div style={{ fontSize:12, color:'var(--text3)' }}>
          <span style={{ color:'var(--text)', fontWeight:500 }}>{Object.keys(dailyData).length}</span> active days
        </div>
        <div style={{ fontSize:12, color:'var(--text3)' }}>
          Peak: <span style={{ color:'var(--red)', fontWeight:500 }}>
            {Object.values(dailyData).length ? '₹' + Math.max(...Object.values(dailyData)).toLocaleString('en-IN') : '—'}
          </span>
        </div>
        <div style={{ fontSize:12, color:'var(--text3)' }}>
          Avg/day: <span style={{ color:'var(--text)', fontWeight:500 }}>
            {Object.values(dailyData).length
              ? '₹' + Math.round(Object.values(dailyData).reduce((a,b)=>a+b,0) / daysInMonth).toLocaleString('en-IN')
              : '—'}
          </span>
        </div>
      </div>
    </div>
  );
}
