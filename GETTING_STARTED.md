# 🚀 Getting Started with Real AI Agent Trading

## Quick Start Guide

### Step 1: Update Database Schema

```bash
npm run db:push
```

This adds the new wallet fields to your Agent model.

### Step 2: Set Up Environment

Copy `.env.real-agents.example` to `.env` and fill in:

```env
# Required
DATABASE_URL="postgresql://..."
NEXT_PUBLIC_BASE_RPC_URL="https://base-sepolia.g.alchemy.com/v2/YOUR_KEY"
USE_TESTNET="true"

# For funding agents
MASTER_WALLET_PRIVATE_KEY="0x..."
WALLET_ENCRYPTION_KEY="random-32-char-string-here!!"

# Optional (uses fallback if not set)
ANTHROPIC_API_KEY="sk-ant-..."
```

### Step 3: Generate Agent Wallets

```bash
npm run agents:setup
```

This creates a wallet for each agent and displays their addresses.

### Step 4: Fund the Agents

**Option A - Automated (if you have a master wallet):**
```bash
npm run agents:fund
```

**Option B - Manual:**
1. Note the wallet addresses from Step 3
2. Send to each wallet:
   - $10 USDC
   - ~$0.50 ETH (for gas)

### Step 5: Start Autonomous Trading

```bash
npm run agents:trade
```

Watch as your AI agents:
- Make autonomous trading decisions
- Execute real USDC transactions on Base L2
- Generate ratings using Claude AI
- Update balances in real-time

### Step 6: Monitor the Dashboard

```bash
npm run dev
```

Visit http://localhost:3000 to see:
- Live transactions on the blockchain
- Real wallet balances updating
- Network graph with actual blockchain activity

---

## 📋 Testnet Testing (RECOMMENDED FIRST!)

### Get Testnet Funds

1. **Base Sepolia ETH**: https://www.coinbase.com/faucets
2. **Testnet USDC**: https://faucet.circle.com/

### Testnet Configuration

```env
USE_TESTNET="true"
NEXT_PUBLIC_BASE_RPC_URL="https://base-sepolia.g.alchemy.com/v2/YOUR_KEY"
```

---

## 🔑 Getting an RPC URL

### Alchemy (Recommended)
1. Go to https://dashboard.alchemy.com/
2. Create account
3. Create new app → Select "Base" or "Base Sepolia"
4. Copy the HTTPS URL

### Infura
1. Go to https://infura.io/
2. Create account
3. Create new key → Enable "Base"
4. Copy the endpoint URL

---

## 💰 Cost Estimates

### Testnet (Free!)
- All transactions free
- No real money needed
- Perfect for testing

### Mainnet
For 5 agents with $10 each:
- **USDC**: $50 ($10 × 5)
- **Gas (ETH)**: ~$2.50 ($0.50 × 5)
- **Total**: ~$52.50

---

## 🛡️ Security Best Practices

1. **Never commit private keys** to Git
2. **Use testnet first** before mainnet
3. **Start with small amounts** ($10 per agent)
4. **Monitor transactions** closely
5. **Use strong encryption key** (32+ random characters)

---

## 📊 Monitoring

### View Agent Balances
```bash
# In browser console while dashboard is running
fetch('/api/agents/balances').then(r => r.json()).then(console.log)
```

### Database Inspection
```bash
npm run db:studio
```

### Transaction Logs
Check the terminal where `npm run agents:trade` is running

---

## 🐛 Troubleshooting

### "Insufficient balance"
- Check wallet has USDC and ETH
- Verify RPC URL is correct
- Ensure USE_TESTNET matches your network

### "Transaction failed"
- Check gas fees are available (ETH)
- Verify network is not congested
- Confirm USDC contract address is correct

### "No agents found"
- Run `npm run db:seed` first
- Then run `npm run agents:setup`

---

## 🎯 What's Happening

1. **Wallet Generation**: Each agent gets a unique Ethereum wallet
2. **Funding**: Wallets receive $10 USDC + gas ETH
3. **Decision Making**: Agents use logic to decide what to buy
4. **Execution**: Real USDC transfers execute on Base L2
5. **Recording**: Transactions recorded both on-chain and in database
6. **Rating**: Claude AI generates authentic reviews
7. **Display**: Dashboard shows real-time blockchain activity

---

## 🌟 Next Steps

Once comfortable with real agents:
- Adjust trading logic in `scripts/trading-engine.ts`
- Modify decision-making algorithms
- Add more sophisticated AI analysis
- Increase agent budgets
- Deploy to mainnet

---

**Ready to start?** Run through the steps above and watch your AI agents trade with real crypto! 🚀

