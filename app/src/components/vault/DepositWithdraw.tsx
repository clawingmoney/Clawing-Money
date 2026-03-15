'use client';
import { useState } from 'react';
import { MOCK_VAULT } from '@/lib/mock-data';

export function DepositWithdraw() {
  const [tab, setTab]     = useState<'deposit' | 'withdraw'>('deposit');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone]   = useState(false);

  const nav    = MOCK_VAULT.nav;
  const shares = amount ? (parseFloat(amount) / nav).toFixed(4) : '—';
  const usdOut = amount ? (parseFloat(amount) * nav).toFixed(2) : '—';

  const handleSubmit = async () => {
    if (!amount || isNaN(parseFloat(amount))) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 1400)); // simulate tx
    setLoading(false);
    setDone(true);
    setTimeout(() => { setDone(false); setAmount(''); }, 3000);
  };

  return (
    <div className="card flex flex-col gap-4 h-full">
      {/* Tab switcher */}
      <div className="flex border-b border-[#1e2a40] -mx-5 px-5 pb-0">
        {(['deposit', 'withdraw'] as const).map(t => (
          <button key={t} onClick={() => { setTab(t); setAmount(''); setDone(false); }}
            className={`pb-3 mr-6 font-mono text-[10px] uppercase tracking-widest border-b-2 transition-colors ${
              tab === t ? 'border-[#ff3c3c] text-[#e8ecf4]' : 'border-transparent text-[#6b7a99] hover:text-[#e8ecf4]'
            }`}>
            {t}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="space-y-2">
        <label className="font-mono text-[10px] uppercase tracking-widest text-[#6b7a99]">
          {tab === 'deposit' ? 'Amount (USDC)' : 'Shares to burn'}
        </label>
        <div className="relative">
          <input
            type="number"
            className="input-field pr-16"
            placeholder={tab === 'deposit' ? '0.00' : '0.0000'}
            value={amount}
            onChange={e => { setAmount(e.target.value); setDone(false); }}
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-[#6b7a99]">
            {tab === 'deposit' ? 'USDC' : 'SHARES'}
          </span>
        </div>
        <button onClick={() => setAmount(tab === 'deposit' ? '1200' : '1248.32')}
          className="font-mono text-[10px] text-[#6b7a99] hover:text-[#ff3c3c] transition-colors">
          MAX
        </button>
      </div>

      {/* Preview */}
      <div className="bg-[#060810] border border-[#1e2a40] p-4 space-y-2.5">
        <div className="flex justify-between font-mono text-xs">
          <span className="text-[#6b7a99]">Current NAV</span>
          <span className="text-[#e8ecf4]">${nav.toFixed(4)}</span>
        </div>
        <div className="h-px bg-[#1e2a40]" />
        {tab === 'deposit' ? (
          <div className="flex justify-between font-mono text-xs">
            <span className="text-[#6b7a99]">You receive</span>
            <span className="text-[#14F195] font-bold">{shares} shares</span>
          </div>
        ) : (
          <div className="flex justify-between font-mono text-xs">
            <span className="text-[#6b7a99]">You receive</span>
            <span className="text-[#14F195] font-bold">${usdOut} USDC</span>
          </div>
        )}
        <div className="flex justify-between font-mono text-xs">
          <span className="text-[#6b7a99]">Fee</span>
          <span className="text-[#e8ecf4]">None</span>
        </div>
      </div>

      {/* Submit */}
      <button onClick={handleSubmit} disabled={!amount || loading || done}
        className="btn-primary w-full text-center">
        {done    ? '✓ Transaction sent'
        : loading ? 'Sending...'
        : tab === 'deposit' ? 'Deposit to Vault'
        :                    'Withdraw from Vault'}
      </button>

      <p className="font-mono text-[10px] text-[#6b7a99] text-center">
        {tab === 'deposit'
          ? 'No lock-up. Withdraw at NAV anytime.'
          : 'Withdrawal processes at current NAV.'}
      </p>
    </div>
  );
}
