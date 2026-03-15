# ClawingMoney — Vault App

Next.js 14 frontend for the ClawingMoney vault protocol.
Currently running on **mock data** — connect to live programs after mainnet deploy.

## Stack

- **Next.js 14** (App Router)
- **TypeScript** + Tailwind CSS
- **Recharts** for charts
- **@solana/wallet-adapter** for wallet connection
- **@clawingmoney/sdk** for on-chain calls (mock mode now)

## Quick Start

```bash
cd app
pnpm install
pnpm dev
# → http://localhost:3000
```

## Pages & Components

```
src/
├── app/
│   ├── page.tsx          ← Dashboard (Vault / Token / Governance tabs)
│   ├── layout.tsx        ← Root layout
│   └── globals.css       ← Tailwind base + design tokens
│
├── components/
│   ├── layout/
│   │   └── Topbar.tsx          ← Fixed nav + wallet button
│   └── vault/
│       ├── VaultOverview.tsx   ← Top metrics row (TVL, NAV, APY, status)
│       ├── NavChart.tsx        ← NAV/TVL area chart with toggle
│       ├── DepositWithdraw.tsx ← Deposit + withdraw form with NAV preview
│       ├── AllocationPanel.tsx ← 3 strategy bars with drift indicators
│       ├── UserPosition.tsx    ← Shares, P&L, cost basis
│       ├── TransactionFeed.tsx ← Recent activity log
│       └── TokenStats.tsx      ← $CLAWING token tab
│
└── lib/
    └── mock-data.ts      ← All mock data (swap for SDK calls later)
```

## Connecting to Live Programs

When smart contracts are deployed, replace mock data calls in each component:

```typescript
// BEFORE (mock)
import { MOCK_VAULT } from '@/lib/mock-data';
const tvl = MOCK_VAULT.tvl;

// AFTER (live)
import { ClawingMoneyClient } from '@clawingmoney/sdk';
const client = new ClawingMoneyClient({ rpcUrl: process.env.NEXT_PUBLIC_RPC_URL! });
const metrics = await client.getMetrics();
const tvl = Number(metrics.tvlUsdc) / 1e6;
```

## Environment Variables

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_RPC_URL=https://mainnet.helius-rpc.com/?api-key=YOUR_KEY
NEXT_PUBLIC_CLUSTER=mainnet-beta
NEXT_PUBLIC_VAULT_PROGRAM_ID=CLAWvau1t...
```

## Design Tokens

All colors are in `globals.css` as CSS variables:

| Variable    | Value     | Usage                   |
|-------------|-----------|-------------------------|
| `--accent`  | `#ff3c3c` | Primary red, CTAs       |
| `--sol`     | `#9945FF` | Solana purple           |
| `--sol2`    | `#14F195` | Solana green, positive  |
| `--cyan`    | `#00e5ff` | Accent highlights       |
| `--surface` | `#0c1020` | Card backgrounds        |
| `--border`  | `#1e2a40` | All borders             |
| `--muted`   | `#6b7a99` | Secondary text          |
