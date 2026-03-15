'use client';
import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { MOCK_NAV_HISTORY } from '@/lib/mock-data';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0c1020] border border-[#1e2a40] px-4 py-3 font-mono text-xs">
      <div className="text-[#6b7a99] mb-1">{label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex gap-3 justify-between">
          <span style={{ color: p.color }}>{p.name}</span>
          <span className="text-[#e8ecf4] font-bold">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

export function NavChart() {
  const [view, setView] = useState<'nav' | 'tvl'>('nav');

  return (
    <div className="card h-full flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="card-title mb-0">NAV / TVL History</div>
        <div className="flex gap-1">
          {(['nav', 'tvl'] as const).map(v => (
            <button key={v} onClick={() => setView(v)}
              className={`font-mono text-[10px] uppercase tracking-widest px-3 py-1.5 border transition-colors ${
                view === v
                  ? 'border-[#ff3c3c] text-[#ff3c3c] bg-[rgba(255,60,60,0.06)]'
                  : 'border-[#1e2a40] text-[#6b7a99] hover:border-[#6b7a99]'
              }`}>
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          {view === 'nav' ? (
            <AreaChart data={MOCK_NAV_HISTORY} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="navGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ff3c3c" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#ff3c3c" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: '#6b7a99', fontSize: 9, fontFamily: 'Space Mono' }}
                     tickLine={false} axisLine={false} interval={6} />
              <YAxis domain={['auto','auto']} tick={{ fill: '#6b7a99', fontSize: 9, fontFamily: 'Space Mono' }}
                     tickLine={false} axisLine={false} width={52}
                     tickFormatter={v => `$${v.toFixed(3)}`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="nav" stroke="#ff3c3c" strokeWidth={1.5}
                    fill="url(#navGrad)" name="NAV" dot={false} />
            </AreaChart>
          ) : (
            <AreaChart data={MOCK_NAV_HISTORY} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="tvlGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#9945FF" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#9945FF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: '#6b7a99', fontSize: 9, fontFamily: 'Space Mono' }}
                     tickLine={false} axisLine={false} interval={6} />
              <YAxis domain={['auto','auto']} tick={{ fill: '#6b7a99', fontSize: 9, fontFamily: 'Space Mono' }}
                     tickLine={false} axisLine={false} width={64}
                     tickFormatter={v => `$${(v/1e6).toFixed(1)}M`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="tvl" stroke="#9945FF" strokeWidth={1.5}
                    fill="url(#tvlGrad)" name="TVL ($)" dot={false} />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
