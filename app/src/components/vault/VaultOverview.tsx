'use client';
import { MOCK_VAULT } from '@/lib/mock-data';
import { formatDistanceToNow } from 'date-fns';

function Metric({ label, value, sub, accent }: {
  label: string; value: string; sub?: string; accent?: string;
}) {
  return (
    <div className="card flex flex-col gap-1">
      <div className="card-title">{label}</div>
      <div className="stat-big" style={accent ? { color: accent } : {}}>{value}</div>
      {sub && <div className="font-mono text-xs text-[#6b7a99]">{sub}</div>}
    </div>
  );
}

export function VaultOverview() {
  const v = MOCK_VAULT;
  const tvlStr = `$${(v.tvl / 1_000_000).toFixed(2)}M`;
  const navStr = `$${v.nav.toFixed(4)}`;
  const apyStr = `${v.apy7d.toFixed(1)}%`;
  const change = v.navChange24h >= 0 ? `+${v.navChange24h}%` : `${v.navChange24h}%`;
  const lastReb = formatDistanceToNow(v.lastRebalance, { addSuffix: true });

  return (
    <div className="grid grid-cols-5 gap-4">
      <Metric label="Total Value Locked" value={tvlStr} sub="Across all strategies" accent="#ff3c3c" />
      <Metric label="Current NAV" value={navStr} sub={`${change} 24h`} accent={v.navChange24h >= 0 ? '#14F195' : '#ff3c3c'} />
      <Metric label="APY (7-day)" value={apyStr} sub={`${v.apy30d.toFixed(1)}% 30-day`} />
      <Metric label="Last Rebalance" value={lastReb} sub="Auto via Jupiter" />
      <div className="card flex flex-col gap-1">
        <div className="card-title">Vault Status</div>
        <div className="flex items-center gap-2 mt-1">
          <span className="w-2 h-2 rounded-full bg-[#14F195] animate-pulse" />
          <span className="font-mono text-sm text-[#14F195] font-bold">ACTIVE</span>
        </div>
        <div className="font-mono text-xs text-[#6b7a99] mt-1">3 strategies running</div>
        <div className="mt-3 h-px bg-[#1e2a40]" />
        <div className="font-mono text-[10px] text-[#6b7a99] mt-2 uppercase tracking-widest">Built on Solana</div>
      </div>
    </div>
  );
}
