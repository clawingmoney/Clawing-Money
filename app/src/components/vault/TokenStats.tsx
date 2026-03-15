'use client';
import { MOCK_TOKEN } from '@/lib/mock-data';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

// Mock burn history
const BURN_HISTORY = Array.from({ length: 20 }, (_, i) => ({
  day: `Day ${i + 1}`,
  burned: Math.round(3000 + i * 700 + Math.sin(i) * 1200),
  cumulative: Math.round(20000 + i * 6200),
}));

function StatCard({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div className="card">
      <div className="card-title">{label}</div>
      <div className="font-mono text-2xl font-bold mt-1" style={{ color: color ?? '#e8ecf4' }}>{value}</div>
      {sub && <div className="font-mono text-xs text-[#6b7a99] mt-1">{sub}</div>}
    </div>
  );
}

export function TokenStats() {
  const t = MOCK_TOKEN;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ff3c3c] mb-2 flex items-center gap-2">
          <span className="w-4 h-px bg-[#ff3c3c]" />
          Token
        </div>
        <h2 className="text-4xl font-bold tracking-wide" style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '0.04em' }}>
          $CLAWING TOKEN
        </h2>
        <p className="text-[#6b7a99] text-sm mt-2">100M fixed supply. Zero inflation. Buyback-and-burn from vault performance fees.</p>
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Token Price"     value={`$${t.price.toFixed(4)}`} sub="DEX spot price" color="#ff3c3c" />
        <StatCard label="Market Cap"      value={`$${(t.marketCap / 1_000_000).toFixed(2)}M`} sub="Circulating supply × price" />
        <StatCard label="Total Burned"    value={t.burned.toLocaleString()} sub={`${(t.burned / t.supply * 100).toFixed(3)}% of supply`} color="#14F195" />
        <StatCard label="Unique Holders"  value={t.holders.toLocaleString()} sub="On-chain wallets" />
      </div>

      {/* Supply breakdown */}
      <div className="card space-y-5">
        <div className="card-title">Supply Breakdown</div>
        {[
          { label: 'Community & Ecosystem', pct: 40, color: '#9945FF',  note: 'Vault participation + governance' },
          { label: 'Team & Contributors',   pct: 20, color: '#ff3c3c',  note: '2yr vesting, 6mo cliff' },
          { label: 'Buyback & Burn Reserve',pct: 20, color: '#14F195',  note: 'Auto-funded by performance fees' },
          { label: 'Treasury DAO',          pct: 15, color: '#00e5ff',  note: 'Community-controlled spending' },
          { label: 'Early Investors',       pct: 5,  color: '#ff7a00',  note: '18mo vesting' },
        ].map(row => (
          <div key={row.label} className="space-y-1.5">
            <div className="flex justify-between items-baseline">
              <span className="font-mono text-[11px] text-[#e8ecf4]">{row.label}</span>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] text-[#6b7a99]">{row.note}</span>
                <span className="font-mono text-sm font-bold" style={{ color: row.color }}>{row.pct}%</span>
              </div>
            </div>
            <div className="h-1.5 bg-[#1e2a40] overflow-hidden">
              <div className="h-full" style={{ width: `${row.pct}%`, background: row.color, opacity: 0.8 }} />
            </div>
          </div>
        ))}
      </div>

      {/* Burn chart */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <div className="card-title mb-0">Cumulative Burns</div>
          <span className="font-mono text-[10px] text-[#14F195]">+{t.burned.toLocaleString()} total burned</span>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={BURN_HISTORY} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="burnGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#14F195" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#14F195" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fill: '#6b7a99', fontSize: 9, fontFamily: 'Space Mono' }}
                     tickLine={false} axisLine={false} interval={4} />
              <YAxis tick={{ fill: '#6b7a99', fontSize: 9, fontFamily: 'Space Mono' }}
                     tickLine={false} axisLine={false} width={56}
                     tickFormatter={v => v.toLocaleString()} />
              <Tooltip
                contentStyle={{ background: '#0c1020', border: '1px solid #1e2a40', fontFamily: 'Space Mono', fontSize: 11 }}
                labelStyle={{ color: '#6b7a99' }}
                itemStyle={{ color: '#14F195' }}
              />
              <Area type="monotone" dataKey="cumulative" stroke="#14F195" strokeWidth={1.5}
                    fill="url(#burnGrad)" name="Total burned" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <p className="font-mono text-[10px] text-[#6b7a99]">
          Burns are executed automatically from performance fee revenue. More TVL → more fees → more burns.
        </p>
      </div>

      {/* How to get $CLAWING */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { title: 'Deposit into Vault', desc: 'Earn $CLAWING rewards proportional to your vault participation.', color: '#ff3c3c', icon: '↓' },
          { title: 'Participate in Governance', desc: 'Active voters receive bonus $CLAWING from the ecosystem allocation.', color: '#9945FF', icon: '🗳' },
          { title: 'Buy on Market', desc: 'Purchase $CLAWING directly via Jupiter on Solana.', color: '#14F195', icon: '⚡' },
        ].map(card => (
          <div key={card.title} className="card border-t-2 space-y-2" style={{ borderTopColor: card.color }}>
            <div className="text-xl">{card.icon}</div>
            <div className="font-mono text-sm font-bold" style={{ color: card.color }}>{card.title}</div>
            <p className="font-mono text-[11px] text-[#6b7a99] leading-relaxed">{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
