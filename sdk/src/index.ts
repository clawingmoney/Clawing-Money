// @clawingmoney/sdk
// TypeScript SDK for interacting with the ClawingMoney vault protocol

import {
  Connection,
  PublicKey,
  Transaction,
  TransactionInstruction,
  Keypair,
  SystemProgram,
} from "@solana/web3.js";
import {
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { AnchorProvider, Program, BN, Idl } from "@coral-xyz/anchor";

// ── Constants ────────────────────────────────────────────────

export const PROGRAM_IDS = {
  VAULT:      new PublicKey("CLAWvau1tXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"),
  TOKEN:      new PublicKey("CLAWtok1XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"),
  GOVERNANCE: new PublicKey("CLAWgov1XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"),
} as const;

export const USDC_MINT = new PublicKey(
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"
);

export const SHARE_PRECISION = 1_000_000_000n; // 1e9

// ── Types ────────────────────────────────────────────────────

export interface ClawingMoneyConfig {
  /** Solana RPC endpoint. Defaults to Helius mainnet. */
  rpcUrl:   string;
  /** Optional commitment level */
  commitment?: "confirmed" | "finalized" | "processed";
}

export interface VaultState {
  totalShares:        bigint;
  totalUsdcDeposited: bigint;
  lastNav:            bigint;
  highWaterMark:      bigint;
  isPaused:           boolean;
  strategyStableBps:  number;
  strategyTradingBps: number;
  strategyRevenueBps: number;
}

export interface UserPosition {
  owner:          string;
  shares:         bigint;
  costBasisUsdc:  bigint;
  lastDeposit:    number;
}

export interface DepositResult {
  txSignature:   string;
  sharesMinted:  bigint;
  usdcDeposited: bigint;
  navAtDeposit:  bigint;
}

export interface WithdrawResult {
  txSignature:   string;
  sharesBurned:  bigint;
  usdcReturned:  bigint;
  navAtWithdraw: bigint;
}

export interface VaultMetrics {
  tvlUsdc:       bigint;
  currentNav:    bigint;
  totalShares:   bigint;
  apr7d?:        number;
  apr30d?:       number;
}

// ── Main Client ──────────────────────────────────────────────

export class ClawingMoneyClient {
  private connection: Connection;
  private config:     ClawingMoneyConfig;

  constructor(config: ClawingMoneyConfig) {
    this.config     = config;
    this.connection = new Connection(config.rpcUrl, config.commitment ?? "confirmed");
  }

  // ── Vault PDA ──────────────────────────────────────────────

  static getVaultPda(): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("vault")],
      PROGRAM_IDS.VAULT
    );
  }

  static getUserPositionPda(user: PublicKey): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("position"), user.toBuffer()],
      PROGRAM_IDS.VAULT
    );
  }

  // ── Read: Vault State ──────────────────────────────────────

  /**
   * Fetch current vault state including NAV, TVL, and allocation.
   */
  async getVaultState(): Promise<VaultState> {
    const [vaultPda] = ClawingMoneyClient.getVaultPda();
    const accountInfo = await this.connection.getAccountInfo(vaultPda);

    if (!accountInfo) throw new Error("Vault account not found");

    // TODO: deserialize using generated IDL types
    // Return mock structure for now
    return {
      totalShares:        0n,
      totalUsdcDeposited: 0n,
      lastNav:            SHARE_PRECISION, // 1.0 USDC/share at launch
      highWaterMark:      SHARE_PRECISION,
      isPaused:           false,
      strategyStableBps:  4000,
      strategyTradingBps: 3500,
      strategyRevenueBps: 2500,
    };
  }

  /**
   * Fetch a user's position (shares, cost basis).
   */
  async getUserPosition(user: PublicKey): Promise<UserPosition | null> {
    const [positionPda] = ClawingMoneyClient.getUserPositionPda(user);
    const accountInfo   = await this.connection.getAccountInfo(positionPda);

    if (!accountInfo) return null;

    // TODO: deserialize with IDL
    return null;
  }

  /**
   * Get current NAV (USDC value per share * 1e9).
   */
  async getCurrentNav(): Promise<bigint> {
    const state = await this.getVaultState();
    return state.lastNav;
  }

  /**
   * Calculate USDC value of a given share amount at current NAV.
   */
  async sharesToUsdc(shares: bigint): Promise<bigint> {
    const nav = await this.getCurrentNav();
    return (shares * nav) / SHARE_PRECISION;
  }

  /**
   * Calculate shares received for a given USDC deposit at current NAV.
   */
  async usdcToShares(usdcAmount: bigint): Promise<bigint> {
    const nav = await this.getCurrentNav();
    return (usdcAmount * SHARE_PRECISION) / nav;
  }

  // ── Write: Deposit ─────────────────────────────────────────

  /**
   * Build a deposit transaction.
   * Signs and sends if a signer is provided.
   *
   * @example
   * // AI Agent usage:
   * const result = await client.deposit({
   *   user:       agentKeypair.publicKey,
   *   usdcAmount: 1000_000_000n, // 1000 USDC (6 decimals)
   *   signer:     agentKeypair,
   * });
   */
  async deposit(params: {
    user:       PublicKey;
    usdcAmount: bigint;
    signer?:    Keypair;
  }): Promise<{ transaction: Transaction; signature?: string }> {
    const { user, usdcAmount } = params;

    const [vaultPda]       = ClawingMoneyClient.getVaultPda();
    const [positionPda]    = ClawingMoneyClient.getUserPositionPda(user);
    const userUsdcAccount  = await getAssociatedTokenAddress(USDC_MINT, user);
    const vaultUsdcAccount = await getAssociatedTokenAddress(USDC_MINT, vaultPda, true);

    // TODO: build actual instruction via generated client
    const tx = new Transaction();

    // Ensure user has ATA
    const ataInfo = await this.connection.getAccountInfo(userUsdcAccount);
    if (!ataInfo) {
      tx.add(createAssociatedTokenAccountInstruction(
        user, userUsdcAccount, user, USDC_MINT
      ));
    }

    // Add deposit instruction (placeholder)
    // tx.add(buildDepositIx({ vaultPda, positionPda, userUsdcAccount, vaultUsdcAccount, user, usdcAmount }));

    if (params.signer) {
      const { blockhash } = await this.connection.getLatestBlockhash();
      tx.recentBlockhash   = blockhash;
      tx.feePayer          = user;
      tx.sign(params.signer);

      const signature = await this.connection.sendRawTransaction(tx.serialize());
      await this.connection.confirmTransaction(signature);

      return { transaction: tx, signature };
    }

    return { transaction: tx };
  }

  // ── Write: Withdraw ────────────────────────────────────────

  /**
   * Build a withdraw transaction.
   *
   * @example
   * const result = await client.withdraw({
   *   user:         agentKeypair.publicKey,
   *   sharesToBurn: 500_000_000n, // burn half of 1 share
   *   signer:       agentKeypair,
   * });
   */
  async withdraw(params: {
    user:         PublicKey;
    sharesToBurn: bigint;
    signer?:      Keypair;
  }): Promise<{ transaction: Transaction; signature?: string }> {
    const { user, sharesToBurn } = params;

    // TODO: build actual instruction via generated client
    const tx = new Transaction();

    if (params.signer) {
      const { blockhash } = await this.connection.getLatestBlockhash();
      tx.recentBlockhash   = blockhash;
      tx.feePayer          = user;
      tx.sign(params.signer);

      const signature = await this.connection.sendRawTransaction(tx.serialize());
      await this.connection.confirmTransaction(signature);

      return { transaction: tx, signature };
    }

    return { transaction: tx };
  }

  // ── Metrics ────────────────────────────────────────────────

  async getMetrics(): Promise<VaultMetrics> {
    const state = await this.getVaultState();
    const tvl   = (state.totalShares * state.lastNav) / SHARE_PRECISION;

    return {
      tvlUsdc:     tvl,
      currentNav:  state.lastNav,
      totalShares: state.totalShares,
    };
  }
}

// ── Exports ──────────────────────────────────────────────────

export { ClawingMoneyClient as default };
export * from "./types";
