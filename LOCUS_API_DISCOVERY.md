# 🔍 Locus API Discovery Guide

## Step 1: Add Your API Key to .env

You need to add your Locus API key. **Don't share it here** - do it yourself:

### Option A: Using Terminal
```bash
# Replace YOUR_API_KEY_HERE with your actual key from Locus
echo 'LOCUS_API_KEY="YOUR_API_KEY_HERE"' >> .env
```

### Option B: Manual Edit
Open `.env` file and add this line:
```env
LOCUS_API_KEY="your_actual_key_here"
```

**Make sure your .env looks like:**
```env
DATABASE_URL="postgresql://Welcome123@localhost:5432/agenthub?schema=public"
LOCUS_API_KEY="lcs_live_xxxxxxxxxxxxx"
```

---

## Step 2: Run API Discovery

Once you've added the API key, run:

```bash
npm run locus:test
```

This script will:
- ✅ Test different possible API base URLs
- ✅ Try various endpoint paths
- ✅ Show you what actually works
- ✅ Display the actual API responses
- ✅ Tell us the correct endpoints to use

---

## Step 3: Review Results

The test will show:
- ✅ **Green checkmarks** = Working endpoints!
- ⚠️ **Warnings** = Wrong path but might give hints
- ❌ **Red X** = Doesn't exist

**Look for lines like:**
```
🎯 Working endpoint found: https://api.paywithlocus.com/v1/agents
```

---

## Step 4: Update Integration

Once we know what works, I'll update the integration code to match Locus's actual API structure!

---

## What the Test Checks

The discovery script tests:

### Base URLs:
- `https://api.paywithlocus.com`
- `https://api.locus.ai`
- `https://api.locus.com`
- `https://paywithlocus.com/api`

### Endpoints:
- `/v1/agents`
- `/v1/me`
- `/v1/balance`
- `/api/v1/agents`
- `/agents`
- And more...

### Methods:
- GET requests (checking balances, listing agents)
- POST requests (creating agents, sending payments)

---

## Next Steps After Discovery

Once you run `npm run locus:test`:

1. **Share the results** - Tell me what endpoints worked
2. **I'll update the code** - Match their actual API
3. **Test payments** - Try sending real USDC
4. **Start trading!** - Let agents trade autonomously

---

**Ready? Add your API key to .env, then run `npm run locus:test`!** 🚀

