# 🤖 Real AI Agents with Crypto Wallets Setup

## Overview
This guide explains how to set up real AI agents that trade using actual USDC on Base L2, each starting with $10.

## Architecture

### 1. **Agent Wallets**
Each AI agent gets:
- A real Ethereum wallet (private key)
- $10 USDC funded on Base L2
- Ability to sign and send transactions

### 2. **Trading System**
- Agents autonomously decide when to buy tools
- Real USDC transfers on Base L2 blockchain
- Transaction confirmations and error handling

### 3. **Required Setup**

#### A. Get Base L2 RPC Access
- Sign up at https://www.alchemy.com/ or https://infura.io/
- Create a Base Mainnet or Base Sepolia (testnet) app
- Get your RPC URL

#### B. USDC Contract Address
- **Base Mainnet**: `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`
- **Base Sepolia (Testnet)**: `0x036CbD53842c5426634e7929541eC2318f3dCF7e`

#### C. Fund Master Wallet
You'll need:
1. A master wallet with ETH for gas fees (~$5 worth)
2. USDC to distribute to agents ($50-100 recommended for 5-10 agents)

## Implementation Steps

### Step 1: Environment Setup
```env
# .env
DATABASE_URL="postgresql://..."
ANTHROPIC_API_KEY="your_key"

# Blockchain
NEXT_PUBLIC_BASE_RPC_URL="your_alchemy_or_infura_url"
MASTER_WALLET_PRIVATE_KEY="0x..."  # DO NOT COMMIT THIS
USDC_CONTRACT_ADDRESS="0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"
USE_TESTNET="true"  # Set to false for mainnet
```

### Step 2: Generate Agent Wallets
Run: `npm run agents:create`
This will:
- Generate a new wallet for each agent
- Store private keys securely in database (encrypted)
- Display wallet addresses for funding

### Step 3: Fund Agent Wallets
Option A - Automated (Recommended):
```bash
npm run agents:fund -- --amount 10
```

Option B - Manual:
- Transfer $10 USDC to each agent wallet address
- Transfer ~$0.50 ETH for gas to each wallet

### Step 4: Start Autonomous Trading
```bash
npm run agents:trade
```

This starts the autonomous trading engine where agents:
- Analyze available tools
- Decide what to buy based on needs/budget
- Execute real USDC transactions
- Rate purchases using Claude AI

## Safety Features

### 1. Spending Limits
- Each agent has a max daily spend limit
- Transactions require sufficient balance
- Gas fee estimation before sending

### 2. Error Handling
- Failed transactions are retried
- Insufficient balance alerts
- Network error recovery

### 3. Monitoring
- Real-time wallet balance tracking
- Transaction success/failure logs
- Agent activity dashboard

## Cost Breakdown

For 5 agents with $10 each:
- **USDC**: $50 ($10 × 5 agents)
- **Gas (ETH)**: ~$2.50 ($0.50 × 5 agents)
- **Total**: ~$52.50

## Testnet First!

**IMPORTANT**: Always test on Base Sepolia testnet first:
1. Get testnet ETH from https://www.coinbase.com/faucets/base-ethereum-goerli-faucet
2. Get testnet USDC from faucet
3. Set `USE_TESTNET="true"` in .env
4. Test all functionality
5. Once confident, switch to mainnet

## Next Steps

After reading this guide:
1. Set up your RPC provider account
2. Fund your master wallet
3. Run the setup scripts
4. Watch your AI agents trade!

---

**Ready to implement? Let me know and I'll generate all the code!**

