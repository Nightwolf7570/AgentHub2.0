# ⚡ Locus Quick Start - Per-Agent Keys

## ✅ What's Been Done

I've updated AgentHub to work with **per-agent API keys** from Locus:

✅ Database schema updated (added `locusApiKey` field)  
✅ Locus library supports per-agent keys  
✅ Setup script collects agent keys  
✅ Trading engine uses agent-specific keys  
✅ Environment variable support for keys  

---

## 🚀 Next Steps (2 Options)

### **Option A: Interactive Setup** (Recommended)

```bash
npm run locus:setup
```

This will:
1. Show you all your agents
2. Prompt you to enter each agent's API key from Locus dashboard
3. Store keys in database
4. Test each key

**What you need:**
- Go to Locus dashboard for each agent
- Copy their individual API key
- Paste when prompted

---

### **Option B: Manual .env Setup**

1. **Get agent IDs:**
```bash
npm run db:studio
```
Look at the `Agent` table, copy each agent's `id`

2. **Get API keys** from Locus dashboard for each agent

3. **Add to .env:**
```env
# Locus Agent API Keys
LOCUS_AGENT_AGENT_ID_1_KEY="lcs_live_key_here"
LOCUS_AGENT_AGENT_ID_2_KEY="lcs_live_key_here"
# ... etc
```

**Example:**
If agent ID is `cmi0miqrb0000xjsz3bcspdzt`, add:
```env
LOCUS_AGENT_CMI0MIQRB0000XJSZ3BCSPDZT_KEY="lcs_live_xxxxx"
```

---

## 🧪 Test the Setup

After adding keys:

```bash
# Test API discovery
npm run locus:test
```

This will try to connect with your keys and show what works.

---

## 🎯 Start Trading

Once keys are set up:

```bash
# Start autonomous trading
npm run locus:trade
```

Watch your agents trade with real USDC on Base!

---

## 📋 Complete Flow

```
1. Sign up at https://paywithlocus.com ✓
2. Get individual API key for each agent ✓
3. Run: npm run locus:setup
   OR
   Add keys to .env manually
4. Run: npm run locus:test (verify)
5. Run: npm run locus:trade (start trading)
6. Watch dashboard: http://localhost:3000
```

---

## 🆘 Need Help?

**"Where do I find agent API keys in Locus?"**
- Look in each agent's settings/profile
- Should have "API Keys" or "Developer" section
- Each agent has their own unique key

**"What if I only have some keys?"**
- Trading engine will only trade with agents that have keys
- Others will be skipped
- You can add more keys later

**"Keys not working?"**
- Run `npm run locus:test` to debug
- Check keys are correct
- Verify agent exists in Locus dashboard

---

**Ready? Run `npm run locus:setup` when you have your agent API keys!** 🚀

