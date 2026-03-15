'use client';
import { useState } from 'react';
import { VaultOverview }    from '@/components/vault/VaultOverview';
import { AllocationPanel }  from '@/components/vault/AllocationPanel';
import { NavChart }         from '@/components/vault/NavChart';
import { UserPosition }     from '@/components/vault/UserPosition';
import { DepositWithdraw }  from '@/components/vault/DepositWithdraw';
import { TransactionFeed }  from '@/components/vault/TransactionFeed';
import { TokenStats }       from '@/components/vault/TokenStats';
import { Topbar }           from '@/components/layout/Topbar';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'vault' | 'token' | 'governance'>('vault');

  return (
    <div className="min-h-screen bg-[#060810] text-[#e8ecf4]">
      <Topbar />

      {/* Tab bar */}
      <div className="border-b border-[#1e2a40] mt-16">
        <div className="max-w-7xl mx-auto px-6 flex gap-0">
          {(['vault', 'token', 'governance'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-4 font-mono text-xs uppercase tracking-widest border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-[#ff3c3c] text-[#e8ecf4]'
                  : 'border-transparent text-[#6b7a99] hover:text-[#e8ecf4]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'vault' && (
        <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">

          {/* Top row: vault overview metrics */}
          <VaultOverview />

          {/* Middle row: chart + deposit/withdraw */}
          <div className="grid grid-cols-3 gap-6">
            <div className="col-span-2">
              <NavChart />
            </div>
            <div>
              <DepositWithdraw />
            </div>
          </div>

          {/* Bottom row: allocation + user position + tx feed */}
          <div className="grid grid-cols-3 gap-6">
            <AllocationPanel />
            <UserPosition />
            <TransactionFeed />
          </div>

        </main>
      )}

      {activeTab === 'token' && (
        <main className="max-w-7xl mx-auto px-6 py-8">
          <TokenStats />
        </main>
      )}

      {activeTab === 'governance' && (
        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="border border-[#1e2a40] bg-[#0c1020] p-12 text-center">
            <div className="font-display text-5xl mb-4" style={{fontFamily:'var(--font-display)'}}>GOVERNANCE</div>
            <p className="text-[#6b7a99] text-sm font-mono">Launching Q2 2026 with $CLAWING token distribution.</p>
          </div>
        </main>
      )}
    </div>
  );
}
