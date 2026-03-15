<div align="center">

<img src="https://img.shields.io/badge/status-in%20development-ff3c3c?style=for-the-badge&labelColor=060810" />
<img src="https://img.shields.io/badge/built%20on-Solana-9945FF?style=for-the-badge&labelColor=060810" />
<img src="https://img.shields.io/badge/powered%20by-Jupiter-14F195?style=for-the-badge&labelColor=060810" />
<img src="https://img.shields.io/badge/license-MIT-6b7a99?style=for-the-badge&labelColor=060810" />

<br /><br />

```
  ██████╗██╗      █████╗ ██╗    ██╗██╗███╗   ██╗ ██████╗
 ██╔════╝██║     ██╔══██╗██║    ██║██║████╗  ██║██╔════╝
 ██║     ██║     ███████║██║ █╗ ██║██║██╔██╗ ██║██║  ███╗
 ██║     ██║     ██╔══██║██║███╗██║██║██║╚██╗██║██║   ██║
 ╚██████╗███████╗██║  ██║╚███╔███╔╝██║██║ ╚████║╚██████╔╝
  ╚═════╝╚══════╝╚═╝  ╚═╝ ╚══╝╚══╝ ╚═╝╚═╝  ╚═══╝ ╚═════╝
                        M O N E Y
```

# ClawingMoney

**Autonomous Treasury Management for the Agent Economy — Built on Solana**

*Three contracts. Two wallets. One agent. Zero inflation. Every position on-chain.*

[Website](https://clawingmoney.xyz) · [Whitepaper](docs/whitepaper.md) · [Join Waitlist](https://clawingmoney.xyz/#waitlist) · [X / Twitter](https://x.com/ClawingMoney)

</div>

---

> ⚠️ **This repository is under active development and is NOT production-ready.**
> Smart contracts have not been audited. Do not use with real funds.
> Mainnet launch is targeted for Q2 2026 after independent security audit.

---

## What is ClawingMoney?

There are 18,000+ AI agents active on Solana. They generate real revenue. Almost all of them leave that capital sitting idle in a wallet — earning nothing.

ClawingMoney is a **managed vault protocol** that turns idle capital into working capital through a single entry point:

- **One USDC deposit** → vault allocates across three parallel strategies
- **No custom DeFi integration** → one API call from any agent or human
- **Withdraw at NAV anytime** → no lock-up, no penalties
- **Everything on-chain** → no dashboard to trust, the chain is the dashboard

Built on **Solana** for 65,000 TPS, $0.00025 tx fees, and 400ms finality — the only chain where active rebalancing is economically viable.

---

## Three Strategies, One Vault

| Strategy | Allocation | Target APY | Venue |
|---|---|---|---|
| Stable Yield | 40% | 8–15% | Kamino, Marginfi |
| Agent Economy Trading | 35% | 15–40% | Jupiter DEX |
| Revenue-Generating Assets | 25% | 20–60% | Whitelisted protocols |

---

## Repository Structure

```
clawingmoney/
├── programs/                  # Solana smart contracts (Anchor / Rust)
│   ├── vault/                 #   Core vault — deposit, NAV, rebalancing, withdraw
│   ├── token/                 #   $CLAWING SPL token — fixed supply, burn mechanism
│   └── governance/            #   Proposals, voting, time-lock execution
│
├── tests/                     # Anchor test suites
│   ├── vault/                 #   Vault instruction tests
│   ├── token/                 #   Token burn tests
│   ├── governance/            #   Proposal + voting tests
│   └── integration/           #   End-to-end cross-program tests
│
├── sdk/                       # TypeScript SDK — npm: @clawingmoney/sdk
│   ├── src/index.ts           #   ClawingMoneyClient (deposit, withdraw, NAV)
│   └── examples/              #   AI agent integration examples
│
├── app/                       # Next.js vault dashboard (React + Tailwind)
│   └── src/
│       ├── app/               #   Pages (dashboard, token, governance tabs)
│       ├── components/vault/  #   VaultOverview, NavChart, DepositWithdraw, etc.
│       └── lib/mock-data.ts   #   Mock data — swap for SDK calls post-deploy
│
├── api/                       # Node.js backend + rebalancing engine
│   └── src/jobs/              #   Rebalancing engine (15min interval, Jupiter routing)
│
├── scripts/                   # Deploy scripts
│   └── deploy/devnet.ts       #   Devnet deploy + initialization
│
├── configs/                   # Environment configuration
│   └── .env.example           #   All required environment variables
│
└── .github/workflows/         # CI/CD — Rust lint + Anchor build + TS typecheck
    └── ci.yml
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Smart Contracts | Anchor 0.30 (Rust), Solana 1.18 |
| DEX / Swap Routing | Jupiter API v6 |
| Lending / Yield | Kamino, Marginfi |
| Active Trading | Drift Protocol |
| Price Oracles | Pyth Network |
| RPC Node | Helius |
| Admin Keys | Squads Multisig |
| SDK | TypeScript, @solana/web3.js |
| Frontend | Next.js 14, React 18, Tailwind CSS, Recharts |
| Backend | Node.js, PostgreSQL, Redis |
| CI/CD | GitHub Actions |

---

## Quick Start

### Prerequisites

```bash
# Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/stable/install)"

# Anchor
cargo install --git https://github.com/coral-xyz/anchor avm --locked
avm install 0.30.1 && avm use 0.30.1

# Node.js 18+ and pnpm
npm install -g pnpm
```

### Build & Test

```bash
git clone https://github.com/YOUR_ORG/clawingmoney
cd clawingmoney

# Install JS dependencies
pnpm install

# Build Solana programs
anchor build

# Run tests on localnet
anchor test

# Run vault dashboard locally (mock data)
cd app && pnpm dev
# → http://localhost:3000
```

### Environment Setup

```bash
cp configs/.env.example configs/.env.devnet
# Fill in your Helius API key, keypair path, etc.
```

---

## $CLAWING Token

| Parameter | Value |
|---|---|
| Total Supply | 100,000,000 (fixed forever) |
| Inflation | None |
| Community Allocation | 40% |
| Performance Fee | 10% of profits only |
| Fee Distribution | 50% buyback-burn · 30% treasury · 20% stakers |

---

## Development Status

| Component | Status |
|---|---|
| Vault program (Anchor/Rust) | 🟡 Skeleton — core instructions written, Jupiter CPI pending |
| Token program | 🟡 Skeleton — burn mechanism written, mint authority pending |
| Governance program | 🟡 Skeleton — proposal + voting written, execution CPI pending |
| TypeScript SDK | 🟡 Interface defined, awaiting IDL generation from anchor build |
| Next.js Dashboard | 🟢 Complete with mock data — ready to connect to live programs |
| Rebalancing Engine | 🟡 Skeleton — Jupiter routing integration pending |
| Security Audit | 🔴 Not started — scheduled pre-mainnet |
| Mainnet Deploy | 🔴 Targeting Q2 2026 |

---

## We're Hiring Co-Founders

ClawingMoney is looking for two co-founders to build this from the ground up:

**Technical Co-Founder — Anchor / Rust**
- Deep Solana program development experience
- Has shipped on-chain programs before (DeFi preferred)
- Comfortable with CPI, PDAs, and Anchor constraints
- Co-founder equity

**DeFi Protocol Strategist**
- Deep knowledge of Solana DeFi — Jupiter, Kamino, Drift, Marginfi
- Strong thesis on the AI agent economy
- Experience with yield strategy design
- Co-founder equity

→ **build@clawingmoney.xyz**

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for commit conventions and branch strategy.

For security issues, see [SECURITY.md](SECURITY.md) — do not open public issues for vulnerabilities.

---

## License

MIT — see [LICENSE](LICENSE)

---

<div align="center">
<sub>Built on Solana · Every position on-chain · <a href="https://clawingmoney.xyz">clawingmoney.xyz</a></sub>
</div>
