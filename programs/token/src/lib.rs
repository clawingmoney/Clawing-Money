// ============================================================
// ClawingMoney — Token Program
// $CLAWING SPL Token: 100M fixed supply, burn mechanism
// ============================================================

use anchor_lang::prelude::*;
use anchor_spl::token::{self, Burn, Mint, Token, TokenAccount};

declare_id!("CLAWtok1XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX");

pub mod constants {
    /// 100 million $CLAWING, 9 decimals
    pub const TOTAL_SUPPLY: u64 = 100_000_000 * 1_000_000_000;

    /// Max burn per tx (circuit breaker)
    pub const MAX_BURN_PER_TX: u64 = 1_000_000 * 1_000_000_000;
}

#[program]
pub mod token_program {
    use super::*;

    /// Initialize $CLAWING token metadata and mint authority.
    pub fn initialize(ctx: Context<InitializeToken>) -> Result<()> {
        let state = &mut ctx.accounts.token_state;
        state.mint          = ctx.accounts.mint.key();
        state.authority     = ctx.accounts.authority.key();
        state.total_burned  = 0;
        state.bump          = ctx.bumps.token_state;

        emit!(TokenInitialized {
            mint:      state.mint,
            authority: state.authority,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    /// Burn $CLAWING tokens permanently.
    /// Called by the vault's fee distribution logic.
    /// All burns are emitted as on-chain events for transparency.
    pub fn burn_tokens(
        ctx: Context<BurnTokens>,
        amount: u64,
    ) -> Result<()> {
        require!(amount > 0, TokenError::ZeroAmount);
        require!(amount <= constants::MAX_BURN_PER_TX, TokenError::ExceedsMaxBurn);

        let state = &mut ctx.accounts.token_state;
        require!(
            ctx.accounts.burn_authority.key() == state.authority,
            TokenError::Unauthorized
        );

        // Burn tokens via CPI to SPL token program
        token::burn(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Burn {
                    mint:      ctx.accounts.mint.to_account_info(),
                    from:      ctx.accounts.source_account.to_account_info(),
                    authority: ctx.accounts.burn_authority.to_account_info(),
                },
            ),
            amount,
        )?;

        state.total_burned = state.total_burned
            .checked_add(amount)
            .ok_or(TokenError::MathOverflow)?;

        emit!(TokensBurned {
            amount,
            total_burned: state.total_burned,
            timestamp:    Clock::get()?.unix_timestamp,
        });

        Ok(())
    }
}

// ── Accounts ─────────────────────────────────────────────────

#[derive(Accounts)]
pub struct InitializeToken<'info> {
    #[account(
        init,
        payer = authority,
        space = TokenState::LEN,
        seeds = [b"token_state"],
        bump
    )]
    pub token_state: Account<'info, TokenState>,

    pub mint: Account<'info, Mint>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct BurnTokens<'info> {
    #[account(mut, seeds = [b"token_state"], bump = token_state.bump)]
    pub token_state: Account<'info, TokenState>,

    #[account(mut)]
    pub mint: Account<'info, Mint>,

    #[account(mut)]
    pub source_account: Account<'info, TokenAccount>,

    pub burn_authority: Signer<'info>,
    pub token_program:  Program<'info, Token>,
}

// ── State ────────────────────────────────────────────────────

#[account]
pub struct TokenState {
    pub mint:         Pubkey,
    pub authority:    Pubkey,
    pub total_burned: u64,
    pub bump:         u8,
}

impl TokenState {
    pub const LEN: usize = 8 + 32 + 32 + 8 + 1 + 32;
}

// ── Events ───────────────────────────────────────────────────

#[event]
pub struct TokenInitialized {
    pub mint:      Pubkey,
    pub authority: Pubkey,
    pub timestamp: i64,
}

#[event]
pub struct TokensBurned {
    pub amount:       u64,
    pub total_burned: u64,
    pub timestamp:    i64,
}

// ── Errors ───────────────────────────────────────────────────

#[error_code]
pub enum TokenError {
    #[msg("Amount must be greater than zero")]
    ZeroAmount,
    #[msg("Exceeds max burn per transaction")]
    ExceedsMaxBurn,
    #[msg("Unauthorized")]
    Unauthorized,
    #[msg("Math overflow")]
    MathOverflow,
}
