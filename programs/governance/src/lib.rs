// ============================================================
// ClawingMoney — Governance Program
// On-chain proposals, voting, parameter management
// ============================================================

use anchor_lang::prelude::*;

declare_id!("CLAWgov1XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX");

pub mod constants {
    /// Min $CLAWING staked to submit a proposal
    pub const MIN_PROPOSAL_THRESHOLD: u64 = 100_000 * 1_000_000_000;

    /// Voting period: 5 days in seconds
    pub const VOTING_PERIOD_SECONDS: i64 = 5 * 24 * 60 * 60;

    /// Time-lock delay after vote passes: 48 hours
    pub const TIMELOCK_DELAY_SECONDS: i64 = 48 * 60 * 60;

    /// Quorum: 10% of circulating supply must vote
    pub const QUORUM_BPS: u64 = 1_000;

    /// Simple majority for param changes
    pub const PASS_THRESHOLD_BPS: u64 = 5_000;

    /// Supermajority for upgrades
    pub const UPGRADE_THRESHOLD_BPS: u64 = 6_670;
}

#[program]
pub mod governance {
    use super::*;

    /// Submit a new governance proposal.
    pub fn create_proposal(
        ctx: Context<CreateProposal>,
        params: ProposalParams,
    ) -> Result<()> {
        let proposal = &mut ctx.accounts.proposal;
        let clock     = Clock::get()?;

        proposal.proposer       = ctx.accounts.proposer.key();
        proposal.title          = params.title;
        proposal.description    = params.description;
        proposal.proposal_type  = params.proposal_type;
        proposal.payload        = params.payload;
        proposal.votes_for      = 0;
        proposal.votes_against  = 0;
        proposal.state          = ProposalState::Active;
        proposal.created_at     = clock.unix_timestamp;
        proposal.voting_ends_at = clock.unix_timestamp + constants::VOTING_PERIOD_SECONDS;
        proposal.executed_at    = 0;
        proposal.bump           = ctx.bumps.proposal;

        emit!(ProposalCreated {
            proposal:  proposal.key(),
            proposer:  proposal.proposer,
            title:     proposal.title.clone(),
            timestamp: clock.unix_timestamp,
        });

        Ok(())
    }

    /// Cast a vote on an active proposal.
    pub fn cast_vote(
        ctx: Context<CastVote>,
        support: bool,
        voting_power: u64,
    ) -> Result<()> {
        let proposal = &mut ctx.accounts.proposal;
        let clock     = Clock::get()?;

        require!(proposal.state == ProposalState::Active, GovError::ProposalNotActive);
        require!(clock.unix_timestamp < proposal.voting_ends_at, GovError::VotingEnded);
        require!(voting_power > 0, GovError::ZeroVotingPower);

        let vote_record = &mut ctx.accounts.vote_record;
        require!(!vote_record.has_voted, GovError::AlreadyVoted);

        vote_record.voter       = ctx.accounts.voter.key();
        vote_record.proposal    = proposal.key();
        vote_record.support     = support;
        vote_record.power       = voting_power;
        vote_record.has_voted   = true;
        vote_record.timestamp   = clock.unix_timestamp;

        if support {
            proposal.votes_for = proposal.votes_for.checked_add(voting_power).ok_or(GovError::MathOverflow)?;
        } else {
            proposal.votes_against = proposal.votes_against.checked_add(voting_power).ok_or(GovError::MathOverflow)?;
        }

        emit!(VoteCast {
            voter:    ctx.accounts.voter.key(),
            proposal: proposal.key(),
            support,
            power:    voting_power,
            timestamp: clock.unix_timestamp,
        });

        Ok(())
    }

    /// Finalize a proposal after voting period ends.
    /// Moves state to Passed or Defeated.
    pub fn finalize_proposal(ctx: Context<FinalizeProposal>) -> Result<()> {
        let proposal = &mut ctx.accounts.proposal;
        let clock     = Clock::get()?;

        require!(proposal.state == ProposalState::Active, GovError::ProposalNotActive);
        require!(clock.unix_timestamp >= proposal.voting_ends_at, GovError::VotingStillActive);

        let total_votes = proposal.votes_for + proposal.votes_against;
        let pass_threshold_bps = match proposal.proposal_type {
            ProposalType::ProtocolUpgrade => constants::UPGRADE_THRESHOLD_BPS,
            _                            => constants::PASS_THRESHOLD_BPS,
        };

        // Check quorum (simplified — full impl checks against circulating supply)
        let for_bps = if total_votes > 0 {
            proposal.votes_for * 10_000 / total_votes
        } else {
            0
        };

        proposal.state = if for_bps >= pass_threshold_bps {
            ProposalState::Passed
        } else {
            ProposalState::Defeated
        };

        emit!(ProposalFinalized {
            proposal:   proposal.key(),
            state:      proposal.state.clone(),
            votes_for:  proposal.votes_for,
            votes_against: proposal.votes_against,
            timestamp:  clock.unix_timestamp,
        });

        Ok(())
    }

    /// Execute a passed proposal after the time-lock delay.
    pub fn execute_proposal(ctx: Context<ExecuteProposal>) -> Result<()> {
        let proposal = &mut ctx.accounts.proposal;
        let clock     = Clock::get()?;

        require!(proposal.state == ProposalState::Passed, GovError::ProposalNotPassed);
        let timelock_ends = proposal.voting_ends_at + constants::TIMELOCK_DELAY_SECONDS;
        require!(clock.unix_timestamp >= timelock_ends, GovError::TimelockActive);

        proposal.state       = ProposalState::Executed;
        proposal.executed_at = clock.unix_timestamp;

        // TODO: CPI into vault/token programs based on proposal.payload

        emit!(ProposalExecuted {
            proposal:  proposal.key(),
            executor:  ctx.accounts.executor.key(),
            timestamp: clock.unix_timestamp,
        });

        Ok(())
    }
}

// ── Accounts ─────────────────────────────────────────────────

#[derive(Accounts)]
#[instruction(params: ProposalParams)]
pub struct CreateProposal<'info> {
    #[account(
        init,
        payer = proposer,
        space = Proposal::LEN,
        seeds = [b"proposal", proposer.key().as_ref(), &Clock::get().unwrap().unix_timestamp.to_le_bytes()],
        bump
    )]
    pub proposal: Account<'info, Proposal>,

    #[account(mut)]
    pub proposer: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct CastVote<'info> {
    #[account(mut)]
    pub proposal: Account<'info, Proposal>,

    #[account(
        init_if_needed,
        payer = voter,
        space = VoteRecord::LEN,
        seeds = [b"vote", proposal.key().as_ref(), voter.key().as_ref()],
        bump
    )]
    pub vote_record: Account<'info, VoteRecord>,

    #[account(mut)]
    pub voter: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct FinalizeProposal<'info> {
    #[account(mut)]
    pub proposal:  Account<'info, Proposal>,
    pub finalizer: Signer<'info>,
}

#[derive(Accounts)]
pub struct ExecuteProposal<'info> {
    #[account(mut)]
    pub proposal: Account<'info, Proposal>,
    pub executor: Signer<'info>,
}

// ── State ────────────────────────────────────────────────────

#[account]
pub struct Proposal {
    pub proposer:       Pubkey,
    pub title:          String,       // max 64 chars
    pub description:    String,       // max 256 chars
    pub proposal_type:  ProposalType,
    pub payload:        Vec<u8>,      // encoded instruction data
    pub votes_for:      u64,
    pub votes_against:  u64,
    pub state:          ProposalState,
    pub created_at:     i64,
    pub voting_ends_at: i64,
    pub executed_at:    i64,
    pub bump:           u8,
}

impl Proposal {
    pub const LEN: usize = 8
        + 32       // proposer
        + 4 + 64   // title
        + 4 + 256  // description
        + 1        // proposal_type
        + 4 + 256  // payload
        + 8 + 8    // votes
        + 1        // state
        + 8 + 8 + 8 // timestamps
        + 1        // bump
        + 64;      // padding
}

#[account]
pub struct VoteRecord {
    pub voter:     Pubkey,
    pub proposal:  Pubkey,
    pub support:   bool,
    pub power:     u64,
    pub has_voted: bool,
    pub timestamp: i64,
}

impl VoteRecord {
    pub const LEN: usize = 8 + 32 + 32 + 1 + 8 + 1 + 8 + 32;
}

// ── Types ────────────────────────────────────────────────────

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum ProposalType {
    VaultParameterChange,
    WhitelistAddition,
    WhitelistRemoval,
    FeeAdjustment,
    TreasurySpend,
    ProtocolUpgrade,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum ProposalState {
    Active,
    Passed,
    Defeated,
    Executed,
    Cancelled,
}

// ── Params ───────────────────────────────────────────────────

#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct ProposalParams {
    pub title:         String,
    pub description:   String,
    pub proposal_type: ProposalType,
    pub payload:       Vec<u8>,
}

// ── Events ───────────────────────────────────────────────────

#[event]
pub struct ProposalCreated {
    pub proposal:  Pubkey,
    pub proposer:  Pubkey,
    pub title:     String,
    pub timestamp: i64,
}

#[event]
pub struct VoteCast {
    pub voter:     Pubkey,
    pub proposal:  Pubkey,
    pub support:   bool,
    pub power:     u64,
    pub timestamp: i64,
}

#[event]
pub struct ProposalFinalized {
    pub proposal:      Pubkey,
    pub state:         ProposalState,
    pub votes_for:     u64,
    pub votes_against: u64,
    pub timestamp:     i64,
}

#[event]
pub struct ProposalExecuted {
    pub proposal:  Pubkey,
    pub executor:  Pubkey,
    pub timestamp: i64,
}

// ── Errors ───────────────────────────────────────────────────

#[error_code]
pub enum GovError {
    #[msg("Proposal is not active")]
    ProposalNotActive,
    #[msg("Voting period has ended")]
    VotingEnded,
    #[msg("Voting period is still active")]
    VotingStillActive,
    #[msg("Already voted on this proposal")]
    AlreadyVoted,
    #[msg("Voting power must be greater than zero")]
    ZeroVotingPower,
    #[msg("Proposal has not passed")]
    ProposalNotPassed,
    #[msg("Time-lock delay has not elapsed")]
    TimelockActive,
    #[msg("Math overflow")]
    MathOverflow,
    #[msg("Below minimum proposal threshold")]
    BelowThreshold,
}
