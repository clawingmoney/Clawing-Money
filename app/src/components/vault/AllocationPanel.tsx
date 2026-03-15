// AllocationPanel.tsx
'use client';
import { MOCK_ALLOCATION } from '@/lib/mock-data';

export function AllocationPanel() {
  return (
    <div className="card space-y-5">
      <div className="card-title">Strategy Allocation</div>
      {MOCK_ALLOCATION.map(s => {
        const drift = (s.actual - s.target).toFixed(1);
        const driftColor = Math.abs(s.actual - s.target) > 2 ? '#ff7a00' : '#6b7a99';
        return (
          <div key={s.name} className="space-y-2">
            <div className="flex justify-between items-baseline">
              <span className="font-mono text-[10px] uppercase tracking-wide text-[#e8ecf4]">{s.name}</span>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px]" style={{ color: '#14F195' }}>{s.apy}% APY</span>
                <span className="font-mono text-xs font-bold" style={{ color: s.color }}>{s.actual}%</span>
              </div>
            </div>
            {/* Bar */}
            <div className="h-1.5 bg-[#1e2a40] relative overflow-hidden">
              <div className="h-full transition-all duration-700"
                   style={{ width: `${s.actual}%`, background: s.color, opacity: 0.8 }} />
              {/* Target marker */}
              <div className="absolute top-0 bottom-0 w-px bg-white opacity-40"
                   style={{ left: `${s.target}%` }} />
            </div>
            <div className="flex justify-between">
              <span className="font-mono text-[10px] text-[#6b7a99]">{s.protocol}</span>
              <span className="font-mono text-[10px]" style={{ color: driftColor }}>
                {parseFloat(drift) > 0 ? '+' : ''}{drift}% vs target
              </span>
            </div>
          </div>
        );
      })}
      <div className="pt-2 border-t border-[#1e2a40] font-mono text-[10px] text-[#6b7a99]">
        Rebalances when drift &gt; 5% · Powered by Jupiter
      </div>
    </div>
  );
}
