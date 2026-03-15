'use client';
import { MOCK_USER, MOCK_VAULT } from '@/lib/mock-data';
import { format } from 'date-fns';

export function UserPosition() {
  const u = MOCK_USER;
  const pnlColor = u.pnl >= 0 ? '#14F195' : '#ff3c3c';

  return (
    <div className="card space-y-4">
      <div className="card-title">Your Position</div>

      {u.connected ? (
        <>
          <div className="space-y-1">
            <div className="font-mono text-[10px] text-[#6b7a99] uppercase tracking-widest">Position Value</div>
            <div className="font-mono text-3xl font-bold text-[#e8ecf4]">
              ${u.shareValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div className="font-mono text-xs" style={{ color: pnlColor }}>
              {u.pnl >= 0 ? '+' : ''}${u.pnl.toFixed(2)} ({u.pnl >= 0 ? '+' : ''}{u.pnlPct.toFixed(2)}%)
            </div>
          </div>

          <div className="h-px bg-[#1e2a40]" />

          <div className="space-y-2.5">
            {[
              { label: 'Shares held',    value: u.shares.toLocaleString('en-US', { minimumFractionDigits: 2 }) },
              { label: 'Cost basis',     value: `$${u.deposited.toLocaleString('en-US', { minimumFractionDigits: 2 })}` },
              { label: 'Current NAV',    value: `$${MOCK_VAULT.nav.toFixed(4)}` },
              { label: 'Last deposit',   value: format(u.lastDeposit, 'MMM d, yyyy') },
            ].map(row => (
              <div key={row.label} className="flex justify-between">
                <span className="font-mono text-[10px] text-[#6b7a99] uppercase tracking-wide">{row.label}</span>
                <span className="font-mono text-xs text-[#e8ecf4]">{row.value}</span>
              </div>
            ))}
          </div>

          <div className="h-px bg-[#1e2a40]" />

          {/* PnL bar */}
          <div className="space-y-1.5">
            <div className="font-mono text-[10px] text-[#6b7a99] uppercase tracking-widest">Unrealized P&L</div>
            <div className="h-1.5 bg-[#1e2a40] overflow-hidden">
              <div className="h-full transition-all" style={{ width: `${Math.min(u.pnlPct * 5, 100)}%`, background: pnlColor }} />
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 gap-4">
          <div className="font-mono text-sm text-[#6b7a99] text-center">Connect your wallet<br />to view your position</div>
          <button className="btn-primary text-xs px-5 py-2.5">Connect Wallet</button>
        </div>
      )}
    </div>
  );
}
