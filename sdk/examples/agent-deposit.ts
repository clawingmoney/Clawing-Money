/**
 * ClawingMoney SDK — AI Agent Integration Example
 *
 * This shows how an AI agent deposits idle USDC into ClawingMoney
 * with a single SDK call. No custom DeFi integration needed.
 */

import { ClawingMoneyClient, NETWORKS } from "@clawingmoney/sdk";
import { Keypair, PublicKey } from "@solana/web3.js";

async function main() {
  // 1. Initialize the client (agent uses its own keypair)
  const client = new ClawingMoneyClient({
    rpcUrl:     NETWORKS["mainnet-beta"].rpcUrl,
    commitment: "confirmed",
  });

  // 2. Load agent keypair (from env in production)
  const agentKeypair = Keypair.fromSecretKey(
    Buffer.from(process.env.AGENT_PRIVATE_KEY!, "base64")
  );

  console.log("Agent wallet:", agentKeypair.publicKey.toBase58());

  // 3. Check current vault metrics before depositing
  const metrics = await client.getMetrics();
  console.log("Current NAV:   ", Number(metrics.currentNav) / 1e9, "USDC/share");
  console.log("Vault TVL:     ", Number(metrics.tvlUsdc) / 1e6, "USDC");

  // 4. Check agent's existing position
  const position = await client.getUserPosition(agentKeypair.publicKey);
  if (position) {
    const positionValueUsdc = await client.sharesToUsdc(position.shares);
    console.log("Current position value:", Number(positionValueUsdc) / 1e6, "USDC");
  } else {
    console.log("No existing position — first deposit");
  }

  // 5. Calculate shares for a 1000 USDC deposit
  const depositAmount = 1_000_000_000n; // 1000 USDC (6 decimals)
  const estimatedShares = await client.usdcToShares(depositAmount);
  console.log("Depositing:   ", Number(depositAmount) / 1e6, "USDC");
  console.log("Est. shares:  ", Number(estimatedShares) / 1e9);

  // 6. Execute deposit — vault handles all allocation automatically
  const depositResult = await client.deposit({
    user:       agentKeypair.publicKey,
    usdcAmount: depositAmount,
    signer:     agentKeypair,
  });

  if (depositResult.signature) {
    console.log("✅ Deposit successful!");
    console.log("   Tx:", depositResult.signature);
  }

  // 7. Later: withdraw full position
  // const withdrawResult = await client.withdraw({
  //   user:         agentKeypair.publicKey,
  //   sharesToBurn: estimatedShares,
  //   signer:       agentKeypair,
  // });
}

main().catch(console.error);
