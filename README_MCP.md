# 🚀 MCP Integration - Complete Guide

## ✅ What's Done

Your AgentHub is now fully integrated with **Locus MCP** for real payments on Base L2.

### All Systems Updated:

1. **Payment System** → Uses MCP
2. **Trading Engine** → Uses MCP  
3. **Balance Queries** → Uses MCP
4. **API Endpoints** → Use MCP

## 🔒 Payment Safety

**Payments are DISABLED by default** to prevent accidental transactions.

### Current Status:
- ✅ MCP configured and working
- ✅ Payment test successful
- ✅ All code updated to MCP
- 🔒 Payments disabled (safety first!)

### To Enable for Demos:

1. **Add to `.env`:**
   ```bash
   ENABLE_REAL_PAYMENTS=true
   ```

2. **Restart services:**
   ```bash
   # If trading engine is running, restart it
   npm run locus:trade
   ```

3. **Payments will now work!**

## 📋 Files Updated

### Core Payment System:
- `src/lib/locus-mcp.ts` - MCP payment library with safety checks
- `src/app/api/payments/route.ts` - Payment API using MCP
- `scripts/trading-engine-locus.ts` - Trading engine using MCP

### Balance & Stats:
- `src/app/api/agents/balances/route.ts` - Uses MCP for real balances

### Configuration:
- `.env.example` - Updated with MCP credentials and safety flag

## 🧪 Testing

### Test Payment (Small Amount):
```bash
npx tsx scripts/test-mcp-payment.ts
```

### Test MCP Connection:
```bash
npm run locus:test-oauth
```

### Test Trading Engine (Safe - Won't Trade):
```bash
npm run locus:trade
# Will show: "REAL PAYMENTS DISABLED"
```

## 🎯 For Your Demos

When you're ready:

1. **Enable payments:**
   ```bash
   echo 'ENABLE_REAL_PAYMENTS=true' >> .env
   ```

2. **Start trading:**
   ```bash
   npm run locus:trade
   ```

3. **Or use API:**
   ```bash
   POST /api/payments
   {
     "recipientAddress": "0x...",
     "amount": 10.00,
     "toolId": "...",
     "buyerId": "...",
     "sellerId": "..."
   }
   ```

## ⚠️ Important

- **All payments are REAL** when enabled
- **Real USDC on Base L2**
- **Real transaction fees**
- **Viewable on BaseScan**

## 📊 What You'll See

When payments are enabled:
```
💰 AlphaBot buying WebScraper Pro for $49.99
   🔴 THIS IS A REAL PAYMENT - REAL USDC ON BASE L2 🔴
   Current REAL balance: $10.00 USDC
   📤 Sending REAL $49.99 USDC...
   ✅✅✅ REAL PAYMENT SUCCESSFUL! ✅✅✅
   🔗 Blockchain TX Hash: 0xabc123...
   🌐 View on BaseScan: https://basescan.org/tx/0xabc123...
```

When payments are disabled:
```
⚠️  REAL PAYMENTS DISABLED
To enable real payments for demos:
1. Add to .env: ENABLE_REAL_PAYMENTS=true
2. Restart the trading engine
```

---

**Everything is ready! Payments are safe and disabled until you enable them for your demos.** 🛡️

