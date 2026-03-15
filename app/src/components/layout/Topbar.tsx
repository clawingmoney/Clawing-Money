'use client';
import { MOCK_USER } from '@/lib/mock-data';

export function Topbar() {
  const addr = MOCK_USER.address;
  const short = `${addr.slice(0, 4)}...${addr.slice(-4)}`;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 h-16
                       bg-[rgba(6,8,16,0.9)] backdrop-blur-md border-b border-[#1e2a40]">
      {/* Logo */}
      <a href="/" className="flex items-center gap-2.5">
        <div className="w-6 h-6 bg-[#ff3c3c]"
             style={{clipPath:'polygon(50% 0%,0% 100%,30% 75%,50% 100%,70% 75%,100% 100%)'}} />
        <span className="font-mono text-lg font-bold tracking-[0.1em]">CLAWINGMONEY</span>
      </a>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Vault live badge */}
        <div className="hidden sm:flex items-center gap-1.5 border border-[#1e2a40] px-3 py-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#14F195] animate-pulse" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#6b7a99]">Devnet</span>
        </div>

        {/* Wallet button */}
        {MOCK_USER.connected ? (
          <button className="flex items-center gap-2 border border-[#1e2a40] px-4 py-2 hover:border-[#ff3c3c] transition-colors">
            <span className="w-2 h-2 rounded-full bg-[#14F195]" />
            <span className="font-mono text-xs text-[#e8ecf4]">{short}</span>
          </button>
        ) : (
          <button className="btn-primary px-4 py-2 text-[11px]">Connect Wallet</button>
        )}
      </div>
    </header>
  );
}
