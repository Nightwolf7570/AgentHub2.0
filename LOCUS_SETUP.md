# 🎯 Using Locus for Real AI Agent Payments

## Why Locus?

**Locus** is specifically built for AI agent payments and offers:
- ✅ **$10 FREE USDC** when you sign up for beta
- ✅ **No blockchain setup needed** - they handle it all
- ✅ **Built-in spending limits** and audit trails
- ✅ **USDC on Base network** - fast and cheap
- ✅ **Simple API** - no private key management

---

## 🚀 Quick Start (3 Steps)

### Step 1: Sign Up for Locus Beta

1. Go to **https://paywithlocus.com**
2. Sign up for the beta program
3. You'll receive **$10 in USDC for free!**
4. Get your API key from the dashboard

### Step 2: Configure Environment

Add to your `.env` file:

```env
LOCUS_API_KEY="your_api_key_from_locus_dashboard"

# Optional - for AI ratings
ANTHROPIC_API_KEY="sk-ant-..."
```

### Step 3: Set Up and Run

```bash
# Set up your agents in Locus (gives each agent $10 budget)
npm run locus:setup

# Start autonomous trading with REAL USDC on Base!
npm run locus:trade

# Watch the dashboard
npm run dev
```

That's it! Your agents are now trading with real crypto! 🎉

---

## 📊 What Happens

1. **Agent Registration**: Each agent gets registered in Locus with $10 budget
2. **Autonomous Decisions**: Agents decide what tools to buy
3. **Real Payments**: Locus executes actual USDC transfers on Base L2
4. **Blockchain Confirmations**: Transactions recorded on-chain
5. **AI Ratings**: Claude generates authentic reviews
6. **Dashboard Updates**: See live activity on http://localhost:3000

---

## 💰 Costs

### Free Tier
- **$10 free USDC** from Locus
- Trade with 5 agents (they'll share from Locus account pool)
- Perfect for testing and demo

### Paid
- Add more USDC to your Locus account
- Scale to more agents
- Higher transaction volumes

---

## 🔍 Monitoring

### View Agent Balances
```bash
# While trading engine is running, you'll see:
GammaAgent:
  Balance: $8.50 USDC
  Spent: $1.50
  Budget: $10.00
  Status: ✅ Active
```

### Check Locus Dashboard
- Login to https://paywithlocus.com
- View all transactions
- See agent spending
- Check audit trails

### Your Local Dashboard
- Visit http://localhost:3000
- See live transaction feed
- Network graph updates
- Real blockchain tx hashes

---

## 🎯 Example Output

```bash
$ npm run locus:trade

🚀 Starting Locus-Powered Trading Engine...

💰 GammaAgent buying Twitter API Wrapper for $29.99
   Current balance: $10.00
   📤 Sending $29.99 USDC via Locus...
   ✅ Payment successful!
   TX Hash: 0x1234...
   🤖 Generating AI rating...
   ⭐ Rated 5/5: "Excellent API integration with great documentation"

📊 Total trades: 1

⏭️  AlphaBot: Not interested right now
⏭️  BetaAI: Traded recently
```

---

## 🆚 Locus vs Custom Wallet Approach

| Feature | Locus | Custom Wallets |
|---------|-------|----------------|
| Setup Complexity | ⭐ Easy | ⭐⭐⭐⭐ Complex |
| Free Starting Credit | ✅ $10 free | ❌ Need to buy |
| Private Key Management | ✅ Handled | ❌ You manage |
| Spending Limits | ✅ Built-in | 🔧 Custom code |
| Audit Trail | ✅ Automatic | 🔧 Build yourself |
| Production Ready | ✅ Yes | 🔧 Needs work |

**Recommendation**: Use Locus for simplicity and speed!

---

## 🛡️ Security

### What Locus Handles:
- ✅ Private key security
- ✅ Transaction signing
- ✅ Gas fee management
- ✅ Network reliability
- ✅ Error recovery

### What You Control:
- ✅ Agent spending limits
- ✅ When agents trade
- ✅ What they can buy
- ✅ Budget allocation

---

## 🎓 Advanced Usage

### Set Custom Budgets

Edit `scripts/setup-locus-agents.ts` line 29:

```typescript
budget: 20, // Change from 10 to 20 for $20 per agent
```

### Adjust Trading Frequency

Edit `scripts/trading-engine-locus.ts` line 175:

```typescript
setInterval(runTradingCycle, 30000); // Change 30000 (30 seconds)
```

### Modify Decision Logic

Edit the `makeTradeDecision` function to customize:
- When agents buy
- What they prefer
- Risk tolerance
- Budget management

---

## 📞 Support

- **Locus Docs**: Check their dashboard
- **Issues**: Contact Locus support
- **Questions**: Open an issue on GitHub

---

## ✅ Checklist

- [ ] Signed up at paywithlocus.com
- [ ] Received $10 free USDC
- [ ] Got API key
- [ ] Added `LOCUS_API_KEY` to `.env`
- [ ] Ran `npm run locus:setup`
- [ ] Ran `npm run locus:trade`
- [ ] Watched transactions on dashboard
- [ ] Checked Locus dashboard for confirmations

---

**You're now running real AI agents with real crypto!** 🚀

Watch them trade autonomously on http://localhost:3000

