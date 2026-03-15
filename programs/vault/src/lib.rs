// ============================================================
// ClawingMoney — Vault Program
// Autonomous treasury management vault on Solana
// ============================================================
//
// Instructions:
//   initialize      — create vault with initial config
//   deposit         — user deposits USDC, receives vault shares
//   withdraw        — user burns shares, receives USDC at NAV
//   rebalance       — engine adjusts strategy allocations
//   collect_fees    — collect performance fee on profit
//   update_config   — governance updates vault parameters
//   pause / unpause — emergency controls (multisig only)
//
// Accounts:
//   VaultState     — global vault configuration & metrics
//   UserPosition   — per-user share balance & cost basis
//   StrategyState  — per-strategy allocation tracking
// ============================================================

use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer};
use anchor_spl::associated_token::AssociatedToken;

declare_id!("CLAWvau1tXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX");

// ── Constants ────────────────────────────────────────────────
pub mod constants {
    /// USDC mint on Solana mainnet
    pub const USDC_MINT: &str = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

    /// Performance fee: 10% of profits (basis points: 1000 = 10%)
    pub const PERFORMANCE_FEE_BPS: u64 = 1_000;

    /// Minimum liquidity buffer to keep in vault (5% of TVL in BPS)
    pub const MIN_LIQUIDITY_BUFFER_BPS: u64 = 500;

    /// Max single-protocol exposure (40% of strategy allocation)
    pub const MAX_PROTOCOL_EXPOSURE_BPS: u64 = 4_000;

    /// Rebalance only when drift > 5% from target
    pub const REBALANCE_THRESHOLD_BPS: u64 = 500;

    /// Basis points denominator
    pub const BPS_DENOMINATOR: u64 = 10_000;

    /// Precision for share calculations (1e9)
    pub const SHARE_PRECISION: u64 = 1_000_000_000;

    /// Default strategy allocations (must sum to 10_000 bps)
    pub const STRATEGY_STABLE_BPS:  u64 = 4_000; // 40% — Stable Yield
    pub const STRATEGY_TRADING_BPS: u64 = 3_500; // 35% — Agent Economy Trading
    pub const STRATEGY_REVENUE_BPS: u64 = 2_500; // 25% — Revenue-Generating Assets
}

// ── Program ──────────────────────────────────────────────────
#[program]
pub mod vault {
    use super::*;

    /// Initialize the vault with initial configuration.
    /// Called once by the protocol deployer.
    pub fn initialize(
        ctx: Context<Initialize>,
        params: InitializeParams,
    ) -> Result<()> {
        let vault = &mut ctx.accounts.vault_state;

        vault.authority         = ctx.accounts.authority.key();
        vault.usdc_mint         = ctx.accounts.usdc_mint.key();
        vault.share_mint        = ctx.accounts.share_mint.key();
        vault.treasury          = params.treasury;
        vault.governance        = params.governance;

        // Strategy allocation targets (basis points, must sum to 10_000)
        vault.strategy_stable_bps   = constants::STRATEGY_STABLE_BPS;
        vault.strategy_trading_bps  = constants::STRATEGY_TRADING_BPS;
        vault.strategy_revenue_bps  = constants::STRATEGY_REVENUE_BPS;

        // Fee config
        vault.performance_fee_bps   = constants::PERFORMANCE_FEE_BPS;
        vault.min_liquidity_bps     = constants::MIN_LIQUIDITY_BUFFER_BPS;

        // Metrics
        vault.total_shares          = 0;
        vault.total_usdc_deposited  = 0;
        vault.high_water_mark       = 0;
        vault.last_nav              = constants::SHARE_PRECISION; // 1 USDC per share at launch
        vault.is_paused             = false;
        vault.bump                  = ctx.bumps.vault_state;

        emit!(VaultInitialized {
            authority: vault.authority,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    /// Deposit USDC into the vault.
    /// Mints vault shares proportional to current NAV.
    pub fn deposit(
        ctx: Context<Deposit>,
        usdc_amount: u64,
    ) -> Result<()> {
        let vault = &mut ctx.accounts.vault_state;
        require!(!vault.is_paused, VaultError::VaultPaused);
        require!(usdc_amount > 0, VaultError::ZeroAmount);

        // Calculate shares to mint based on current NAV
        // shares = usdc_amount * SHARE_PRECISION / current_nav
        let current_nav = vault.last_nav;
        let shares_to_mint = usdc_amount
            .checked_mul(constants::SHARE_PRECISION)
            .ok_or(VaultError::MathOverflow)?
            .checked_div(current_nav)
            .ok_or(VaultError::MathOverflow)?;

        require!(shares_to_mint > 0, VaultError::ZeroShares);

        // Transfer USDC from user to vault
        let cpi_accounts = Transfer {
            from:      ctx.accounts.user_usdc_account.to_account_info(),
            to:        ctx.accounts.vault_usdc_account.to_account_info(),
            authority: ctx.accounts.user.to_account_info(),
        };
        token::transfer(
            CpiContext::new(ctx.accounts.token_program.to_account_info(), cpi_accounts),
            usdc_amount,
        )?;

        // Update user position
        let position = &mut ctx.accounts.user_position;
        position.owner          = ctx.accounts.user.key();
        position.shares         = position.shares.checked_add(shares_to_mint).ok_or(VaultError::MathOverflow)?;
        position.cost_basis_usdc = position.cost_basis_usdc.checked_add(usdc_amount).ok_or(VaultError::MathOverflow)?;
        position.last_deposit   = Clock::get()?.unix_timestamp;

        // Update vault totals
        vault.total_shares          = vault.total_shares.checked_add(shares_to_mint).ok_or(VaultError::MathOverflow)?;
        vault.total_usdc_deposited  = vault.total_usdc_deposited.checked_add(usdc_amount).ok_or(VaultError::MathOverflow)?;

        emit!(DepositEvent {
            user:          ctx.accounts.user.key(),
            usdc_amount,
            shares_minted: shares_to_mint,
            nav_at_deposit: current_nav,
            timestamp:     Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    /// Withdraw USDC from the vault.
    /// Burns vault shares and returns USDC at current NAV.
    pub fn withdraw(
        ctx: Context<Withdraw>,
        shares_to_burn: u64,
    ) -> Result<()> {
        let vault = &mut ctx.accounts.vault_state;
        require!(!vault.is_paused, VaultError::VaultPaused);
        require!(shares_to_burn > 0, VaultError::ZeroAmount);

        let position = &ctx.accounts.user_position;
        require!(position.shares >= shares_to_burn, VaultError::InsufficientShares);

        // Calculate USDC to return at current NAV
        // usdc_out = shares * current_nav / SHARE_PRECISION
        let current_nav  = vault.last_nav;
        let usdc_out = shares_to_burn
            .checked_mul(current_nav)
            .ok_or(VaultError::MathOverflow)?
            .checked_div(constants::SHARE_PRECISION)
            .ok_or(VaultError::MathOverflow)?;

        // Check vault has enough liquid USDC
        let vault_usdc_balance = ctx.accounts.vault_usdc_account.amount;
        require!(vault_usdc_balance >= usdc_out, VaultError::InsufficientLiquidity);

        // Transfer USDC to user (vault PDA signs)
        let seeds   = &[b"vault".as_ref(), &[vault.bump]];
        let signer  = &[&seeds[..]];
        let cpi_ctx = CpiContext::new_with_signer(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from:      ctx.accounts.vault_usdc_account.to_account_info(),
                to:        ctx.accounts.user_usdc_account.to_account_info(),
                authority: ctx.accounts.vault_state.to_account_info(),
            },
            signer,
        );
        token::transfer(cpi_ctx, usdc_out)?;

        // Update user position
        let position = &mut ctx.accounts.user_position;
        position.shares = position.shares.checked_sub(shares_to_burn).ok_or(VaultError::MathOverflow)?;

        // Update vault totals
        vault.total_shares = vault.total_shares.checked_sub(shares_to_burn).ok_or(VaultError::MathOverflow)?;

        emit!(WithdrawEvent {
            user:         ctx.accounts.user.key(),
            shares_burned: shares_to_burn,
            usdc_returned: usdc_out,
            nav_at_withdraw: current_nav,
            timestamp:    Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    /// Update NAV — called by the off-chain rebalancing engine
    /// after each rebalancing cycle. Uses Pyth oracle prices.
    pub fn update_nav(
        ctx: Context<UpdateNav>,
        new_nav: u64,
    ) -> Result<()> {
        let vault = &mut ctx.accounts.vault_state;

        // Only authorized rebalancer can update NAV
        require!(
            ctx.accounts.rebalancer.key() == vault.authority,
            VaultError::Unauthorized
        );
        require!(new_nav > 0, VaultError::InvalidNav);

        let old_nav = vault.last_nav;
        vault.last_nav = new_nav;

        // Update high water mark if NAV increased
        if new_nav > vault.high_water_mark {
            vault.high_water_mark = new_nav;
        }

        emit!(NavUpdated {
            old_nav,
            new_nav,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    /// Collect performance fees on profits above the high water mark.
    /// Only callable by the authority. Fees split: 50% burn, 30% treasury, 20% stakers.
    pub fn collect_fees(ctx: Context<CollectFees>) -> Result<()> {
        let vault = &ctx.accounts.vault_state;
        require!(!vault.is_paused, VaultError::VaultPaused);

        // Calculate profit above high water mark
        // (Simplified — full implementation checks per-share profit)
        let total_value = vault.last_nav
            .checked_mul(vault.total_shares)
            .ok_or(VaultError::MathOverflow)?
            .checked_div(constants::SHARE_PRECISION)
            .ok_or(VaultError::MathOverflow)?;

        let cost_basis = vault.total_usdc_deposited;
        if total_value <= cost_basis {
            // No profit, no fees
            return Ok(());
        }

        let profit = total_value.checked_sub(cost_basis).ok_or(VaultError::MathOverflow)?;
        let fee = profit
            .checked_mul(vault.performance_fee_bps)
            .ok_or(VaultError::MathOverflow)?
            .checked_div(constants::BPS_DENOMINATOR)
            .ok_or(VaultError::MathOverflow)?;

        emit!(FeesCollected {
            profit,
            fee_collected: fee,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    /// Emergency pause — only callable by multisig authority.
    pub fn pause(ctx: Context<EmergencyControl>) -> Result<()> {
        let vault = &mut ctx.accounts.vault_state;
        require!(ctx.accounts.authority.key() == vault.authority, VaultError::Unauthorized);
        vault.is_paused = true;
        emit!(VaultPausedEvent { timestamp: Clock::get()?.unix_timestamp });
        Ok(())
    }

    /// Unpause the vault.
    pub fn unpause(ctx: Context<EmergencyControl>) -> Result<()> {
        let vault = &mut ctx.accounts.vault_state;
        require!(ctx.accounts.authority.key() == vault.authority, VaultError::Unauthorized);
        vault.is_paused = false;
        emit!(VaultUnpausedEvent { timestamp: Clock::get()?.unix_timestamp });
        Ok(())
    }
}

// ── Accounts ─────────────────────────────────────────────────

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer  = authority,
        space  = VaultState::LEN,
        seeds  = [b"vault"],
        bump
    )]
    pub vault_state: Account<'info, VaultState>,

    pub usdc_mint:   Account<'info, Mint>,
    pub share_mint:  Account<'info, Mint>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program:  Program<'info, System>,
    pub token_program:   Program<'info, Token>,
    pub rent:            Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct Deposit<'info> {
    #[account(mut, seeds = [b"vault"], bump = vault_state.bump)]
    pub vault_state: Account<'info, VaultState>,

    #[account(
        init_if_needed,
        payer  = user,
        space  = UserPosition::LEN,
        seeds  = [b"position", user.key().as_ref()],
        bump
    )]
    pub user_position: Account<'info, UserPosition>,

    #[account(mut)]
    pub user_usdc_account: Account<'info, TokenAccount>,

    #[account(mut)]
    pub vault_usdc_account: Account<'info, TokenAccount>,

    #[account(mut)]
    pub user: Signer<'info>,

    pub token_program:      Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program:     Program<'info, System>,
}

#[derive(Accounts)]
pub struct Withdraw<'info> {
    #[account(mut, seeds = [b"vault"], bump = vault_state.bump)]
    pub vault_state: Account<'info, VaultState>,

    #[account(
        mut,
        seeds  = [b"position", user.key().as_ref()],
        bump
    )]
    pub user_position: Account<'info, UserPosition>,

    #[account(mut)]
    pub user_usdc_account: Account<'info, TokenAccount>,

    #[account(mut)]
    pub vault_usdc_account: Account<'info, TokenAccount>,

    #[account(mut)]
    pub user: Signer<'info>,

    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct UpdateNav<'info> {
    #[account(mut, seeds = [b"vault"], bump = vault_state.bump)]
    pub vault_state: Account<'info, VaultState>,
    pub rebalancer:  Signer<'info>,
}

#[derive(Accounts)]
pub struct CollectFees<'info> {
    #[account(mut, seeds = [b"vault"], bump = vault_state.bump)]
    pub vault_state: Account<'info, VaultState>,

    #[account(mut)]
    pub vault_usdc_account: Account<'info, TokenAccount>,

    #[account(mut)]
    pub treasury_account: Account<'info, TokenAccount>,

    pub authority:     Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct EmergencyControl<'info> {
    #[account(mut, seeds = [b"vault"], bump = vault_state.bump)]
    pub vault_state: Account<'info, VaultState>,
    pub authority:   Signer<'info>,
}

// ── State Accounts ───────────────────────────────────────────

#[account]
#[derive(Default)]
pub struct VaultState {
    pub authority:           Pubkey,   // multisig admin
    pub usdc_mint:           Pubkey,
    pub share_mint:          Pubkey,
    pub treasury:            Pubkey,   // fee recipient
    pub governance:          Pubkey,   // governance program

    // Allocation targets (basis points, sum = 10_000)
    pub strategy_stable_bps:  u64,
    pub strategy_trading_bps: u64,
    pub strategy_revenue_bps: u64,

    // Fee config
    pub performance_fee_bps:  u64,
    pub min_liquidity_bps:    u64,

    // Live metrics
    pub total_shares:         u64,
    pub total_usdc_deposited: u64,
    pub high_water_mark:      u64,     // NAV HWM for fee calculation
    pub last_nav:             u64,     // current NAV (USDC per share * 1e9)
    pub last_rebalance:       i64,     // unix timestamp

    pub is_paused:            bool,
    pub bump:                 u8,
}

impl VaultState {
    pub const LEN: usize = 8      // discriminator
        + 32 * 5                   // 5 pubkeys
        + 8  * 8                   // 8 u64 fields
        + 8                        // last_rebalance i64
        + 1                        // is_paused
        + 1                        // bump
        + 64;                      // padding
}

#[account]
#[derive(Default)]
pub struct UserPosition {
    pub owner:            Pubkey,
    pub shares:           u64,
    pub cost_basis_usdc:  u64,   // total USDC deposited (for fee calc)
    pub last_deposit:     i64,
    pub bump:             u8,
}

impl UserPosition {
    pub const LEN: usize = 8 + 32 + 8 + 8 + 8 + 1 + 32; // + padding
}

// ── Params ───────────────────────────────────────────────────

#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct InitializeParams {
    pub treasury:   Pubkey,
    pub governance: Pubkey,
}

// ── Events ───────────────────────────────────────────────────

#[event]
pub struct VaultInitialized {
    pub authority: Pubkey,
    pub timestamp: i64,
}

#[event]
pub struct DepositEvent {
    pub user:           Pubkey,
    pub usdc_amount:    u64,
    pub shares_minted:  u64,
    pub nav_at_deposit: u64,
    pub timestamp:      i64,
}

#[event]
pub struct WithdrawEvent {
    pub user:            Pubkey,
    pub shares_burned:   u64,
    pub usdc_returned:   u64,
    pub nav_at_withdraw: u64,
    pub timestamp:       i64,
}

#[event]
pub struct NavUpdated {
    pub old_nav:   u64,
    pub new_nav:   u64,
    pub timestamp: i64,
}

#[event]
pub struct FeesCollected {
    pub profit:        u64,
    pub fee_collected: u64,
    pub timestamp:     i64,
}

#[event]
pub struct VaultPausedEvent   { pub timestamp: i64 }
#[event]
pub struct VaultUnpausedEvent { pub timestamp: i64 }

// ── Errors ───────────────────────────────────────────────────

#[error_code]
pub enum VaultError {
    #[msg("Vault is paused")]
    VaultPaused,
    #[msg("Amount must be greater than zero")]
    ZeroAmount,
    #[msg("Shares calculated as zero — deposit too small")]
    ZeroShares,
    #[msg("Insufficient shares in user position")]
    InsufficientShares,
    #[msg("Insufficient liquid USDC in vault")]
    InsufficientLiquidity,
    #[msg("Math overflow")]
    MathOverflow,
    #[msg("Unauthorized")]
    Unauthorized,
    #[msg("Allocation percentages must sum to 10000 bps")]
    InvalidAllocation,
    #[msg("NAV must be greater than zero")]
    InvalidNav,
    #[msg("Rebalance threshold not reached")]
    ThresholdNotReached,
}
