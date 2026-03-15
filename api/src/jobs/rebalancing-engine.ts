/**
 * ClawingMoney — Rebalancing Engine
 *
 * Runs as a background job. Every interval:
 *   1. Fetch current vault allocation from on-chain state
 *   2. Calculate drift from target allocation
 *   3. If drift > threshold, calculate optimal rebalance via Jupiter
 *   4. Execute rebalance transactions
 *   5. Update NAV on-chain via updateNav instruction
 *   6. Log everything for audit trail
 */

import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import { ClawingMoneyClient } from "@clawingmoney/sdk";

const REBALANCE_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes
const DRIFT_THRESHOLD_BPS   = 500;             // 5%
const BPS_DENOMINATOR        = 10_000;

interface StrategyAllocation {
  stable:  number; // current % in stable yield
  trading: number; // current % in agent trading
  revenue: number; // current % in revenue assets
}

interface RebalanceAction {
  from:       "stable" | "trading" | "revenue";
  to:         "stable" | "trading" | "revenue";
  amountUsdc: bigint;
}

async function fetchCurrentAllocation(): Promise<StrategyAllocation> {
  // TODO: fetch from on-chain strategy state accounts
  // For now returns mock data
  return { stable: 42, trading: 33, revenue: 25 };
}

async function fetchTargetAllocation(): Promise<StrategyAllocation> {
  // Fetch from vault state
  return { stable: 40, trading: 35, revenue: 25 };
}

function calculateDrift(
  current: StrategyAllocation,
  target: StrategyAllocation
): number {
  const driftStable   = Math.abs(current.stable  - target.stable);
  const driftTrading  = Math.abs(current.trading - target.trading);
  const driftRevenue  = Math.abs(current.revenue - target.revenue);
  return Math.max(driftStable, driftTrading, driftRevenue);
}

function needsRebalance(maxDriftPct: number): boolean {
  const driftBps = maxDriftPct * 100;
  return driftBps > DRIFT_THRESHOLD_BPS;
}

async function buildRebalanceActions(
  current: StrategyAllocation,
  target:  StrategyAllocation,
  tvlUsdc: bigint
): Promise<RebalanceAction[]> {
  const actions: RebalanceAction[] = [];

  const strategies = ["stable", "trading", "revenue"] as const;

  for (const strat of strategies) {
    const diff = current[strat] - target[strat];
    if (diff > 0) {
      // Overweight — need to reduce this strategy
      const overweightAmount = (tvlUsdc * BigInt(Math.round(diff * 100))) / BigInt(BPS_DENOMINATOR);

      // Find most underweight strategy to move to
      const underweight = strategies
        .filter(s => s !== strat && current[s] < target[s])
        .sort((a, b) => (current[a] - target[a]) - (current[b] - target[b]))[0];

      if (underweight) {
        actions.push({ from: strat, to: underweight, amountUsdc: overweightAmount });
      }
    }
  }

  return actions;
}

async function executeRebalanceViaJupiter(action: RebalanceAction): Promise<string> {
  /**
   * TODO: full Jupiter integration
   *
   * 1. GET https://quote-api.jup.ag/v6/quote?inputMint=...&outputMint=...&amount=...
   * 2. POST https://quote-api.jup.ag/v6/swap with the quote
   * 3. Sign and send the transaction
   * 4. Confirm and return signature
   */
  console.log(`  [Jupiter] ${action.from} → ${action.to}: ${Number(action.amountUsdc) / 1e6} USDC`);
  return "mock_tx_signature";
}

async function updateNavOnChain(newNav: bigint): Promise<void> {
  /**
   * TODO: call vault.updateNav instruction with the rebalancer keypair
   */
  console.log(`  [NAV] Updated to ${Number(newNav) / 1e9} USDC/share`);
}

async function runRebalanceCycle(): Promise<void> {
  console.log(`\n[${new Date().toISOString()}] Rebalance cycle starting...`);

  try {
    const [current, target] = await Promise.all([
      fetchCurrentAllocation(),
      fetchTargetAllocation(),
    ]);

    const maxDrift = calculateDrift(current, target);
    console.log(`  Max drift: ${maxDrift.toFixed(2)}% (threshold: ${DRIFT_THRESHOLD_BPS / 100}%)`);

    if (!needsRebalance(maxDrift)) {
      console.log("  ✅ No rebalance needed. Allocation within bounds.");
      return;
    }

    console.log("  ⚡ Rebalance triggered!");

    // Mock TVL — in production fetch from vault state
    const tvlUsdc = 2_400_000_000_000n; // $2.4M in USDC (6 decimals)

    const actions = await buildRebalanceActions(current, target, tvlUsdc);
    console.log(`  Actions to execute: ${actions.length}`);

    const signatures: string[] = [];
    for (const action of actions) {
      const sig = await executeRebalanceViaJupiter(action);
      signatures.push(sig);
    }

    // Recalculate and update NAV after rebalance
    const newNav = 1_002_000_000n; // 1.002 USDC/share — mock, use Pyth in production
    await updateNavOnChain(newNav);

    console.log(`  ✅ Rebalance complete. ${actions.length} swaps executed.`);
    console.log(`  Signatures: ${signatures.join(", ")}`);

  } catch (err) {
    console.error("  ❌ Rebalance cycle failed:", err);
    // TODO: send alert to PagerDuty / Slack
  }
}

// ── Entry point ───────────────────────────────────────────────

export async function startRebalancingEngine(): Promise<void> {
  console.log("🚀 ClawingMoney Rebalancing Engine starting...");
  console.log(`   Interval:  ${REBALANCE_INTERVAL_MS / 1000 / 60} minutes`);
  console.log(`   Threshold: ${DRIFT_THRESHOLD_BPS / 100}% drift`);

  // Run immediately on start, then on interval
  await runRebalanceCycle();
  setInterval(runRebalanceCycle, REBALANCE_INTERVAL_MS);
}

startRebalancingEngine().catch(console.error);
