'use client';
import { MOCK_TRANSACTIONS } from '@/lib/mock-data';
import { formatDistanceToNow } from 'date-fns';

const TYPE_CONFIG = {
  deposit:   { label: 'Deposit',   color: '#14F195', icon: '↓' },
  withdraw:  { label: 'Withdraw',  color: '#ff3c3c', icon: '↑' },
  rebalance: { label: 'Rebalance', color: '#9945FF', icon: '⟳' },
};

export function TransactionFeed() {
  return (
    <div className="card flex flex-col gap-4">
      <div className="card-title">Recent Activity</div>

      <div className="space-y-1">
        {MOCK_TRANSACTIONS.map((tx, i) => {
          const cfg = TYPE_CONFIG[tx.type as keyof typeof TYPE_CONFIG];
          return (
            <div key={i} className="flex items-center gap-3 py-2.5 border-b border-[#1e2a40] last:border-0">
              {/* Icon */}
              <div className="w-7 h-7 flex items-center justify-center border border-[#1e2a40] flex-shrink-0"
                   style={{ color: cfg.color, fontSize: 13 }}>
                {cfg.icon}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold" style={{ color: cfg.color }}>
                    {cfg.label}
                  </span>
                  <span className="font-mono text-[10px] text-[#6b7a99] flex-shrink-0">
                    {formatDistanceToNow(tx.time, { addSuffix: true })}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <span className="font-mono text-[10px] text-[#6b7a99]">
                    {tx.amount ? `$${tx.amount.toLocaleString()} USDC` : `NAV $${tx.nav.toFixed(4)}`}
                  </span>
                  <a href={`https://solscan.io/tx/${tx.tx}`} target="_blank" rel="noopener noreferrer"
                     className="font-mono text-[10px] text-[#6b7a99] hover:text-[#ff3c3c] transition-colors">
                    {tx.tx} ↗
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <button className="font-mono text-[10px] text-[#6b7a99] hover:text-[#ff3c3c] transition-colors uppercase tracking-widest text-center">
        View all on Solscan ↗
      </button>
    </div>
  );
}
