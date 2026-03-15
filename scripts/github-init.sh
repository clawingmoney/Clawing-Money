#!/bin/bash
# ============================================================
# ClawingMoney — GitHub Setup Script
# Run this once from the root of the clawingmoney/ folder
# Usage: bash scripts/github-init.sh YOUR_GITHUB_USERNAME
# ============================================================

set -e

USERNAME=${1:-"your-github-username"}
REPO_NAME="clawingmoney"
REMOTE="https://github.com/${USERNAME}/${REPO_NAME}.git"

echo ""
echo "═══════════════════════════════════════════"
echo "  ClawingMoney — GitHub Init"
echo "═══════════════════════════════════════════"
echo ""

# 1. Check we're in the right folder
if [ ! -f "Anchor.toml" ]; then
  echo "❌ Run this script from the clawingmoney/ root folder"
  exit 1
fi

# 2. Git init
if [ ! -d ".git" ]; then
  echo "[1/5] Initializing git..."
  git init
  git branch -M main
else
  echo "[1/5] Git already initialized — skipping"
fi

# 3. Stage all files
echo "[2/5] Staging files..."
git add .

# 4. Initial commit
echo "[3/5] Creating initial commit..."
git commit -m "feat: initial ClawingMoney monorepo

- Vault program (Anchor/Rust) — deposit, withdraw, NAV, pause
- Token program — \$CLAWING SPL with burn mechanism
- Governance program — proposals, voting, time-lock
- TypeScript SDK (@clawingmoney/sdk)
- Next.js vault dashboard (mock data, 7 components)
- Rebalancing engine skeleton
- CI/CD pipeline (GitHub Actions)
- Whitepaper v1.0

Status: In development. Not production-ready.
Audit: Scheduled pre-mainnet (Q2 2026)."

# 5. Add remote and push
echo "[4/5] Adding remote: ${REMOTE}"
git remote add origin "${REMOTE}" 2>/dev/null || git remote set-url origin "${REMOTE}"

echo "[5/5] Pushing to GitHub..."
git push -u origin main

echo ""
echo "═══════════════════════════════════════════"
echo "  ✅ Done! Repo is live at:"
echo "  https://github.com/${USERNAME}/${REPO_NAME}"
echo "═══════════════════════════════════════════"
echo ""
echo "Next steps:"
echo "  1. Go to GitHub → Settings → About"
echo "     Add description: 'Autonomous Treasury Management for the Agent Economy on Solana'"
echo "     Add website: https://clawingmoney.xyz"
echo "     Add topics: solana anchor defi vault ai-agent treasury usdc jupiter"
echo ""
echo "  2. Enable GitHub Issues for bug reports"
echo "  3. Pin the repo to your GitHub profile"
echo "  4. Share the link in your Twitter/X bio"
echo ""
