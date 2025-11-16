# ⏸️ Transaction Pause Control

Control when transactions happen - perfect for demos!

## 🎯 Quick Commands

```bash
# Pause transactions
npm run pause:on

# Resume transactions
npm run pause:off

# Check status
npm run pause
```

## 📋 How It Works

### Method 1: Command Line (Recommended)
```bash
# Pause
npm run pause:on

# Resume
npm run pause:off

# Check status
npm run pause
```

### Method 2: Environment Variable
Add to `.env`:
```bash
PAUSE_TRANSACTIONS=true
```

## 🔒 What Gets Paused

When paused, the following are blocked:
- ✅ Trading engine (`npm run ai:trade`)
- ✅ Trading engine (`npm run locus:trade`)
- ✅ Payment API (`POST /api/payments`)

## 📊 Status Display

When transactions are paused, you'll see:
```
⏸️  TRANSACTIONS PAUSED
   Reason: Pause file (.pause-transactions) exists
   Run: npm run pause:off to resume
```

When active:
```
▶️  Transactions ACTIVE
```

## 🎬 Demo Workflow

1. **Start trading engine**:
   ```bash
   npm run ai:trade
   ```

2. **Pause when needed** (in another terminal):
   ```bash
   npm run pause:on
   ```

3. **Explain/show something** - No new transactions will happen

4. **Resume when ready**:
   ```bash
   npm run pause:off
   ```

5. **Transactions continue** - Agents will start trading again

## ⚠️ Important Notes

- **Pause is checked every cycle** - Transactions stop immediately
- **Resume is instant** - Next cycle will proceed normally
- **Works with both trading engines** - AI and Locus trading
- **API is also protected** - Payment endpoint checks pause status

## 🎯 Use Cases

- **Demos**: Pause to explain, resume to show action
- **Testing**: Pause to test UI without new transactions
- **Debugging**: Pause to investigate issues
- **Presentations**: Control when transactions happen

---

**Perfect for controlling your demos!** ⏸️▶️

