# 🔑 Per-Agent API Keys Setup Guide

## Overview

Locus uses **individual API keys for each agent**, not a single master key. Each agent gets their own key that allows them to make payments.

---

## 🚀 Quick Setup

### Step 1: Get Agent API Keys from Locus Dashboard

1. Go to https://paywithlocus.com
2. Log into your dashboard
3. For each agent, get their individual API key
   - Look for "API Keys" or "Developer" section
   - Each agent should have their own key

### Step 2: Store the Keys

You have **2 options**:

#### **Option A: Store in Database (Recommended)**

Run the setup script:
```bash
npm run locus:setup
```

This will:
- Guide you through entering each agent's API key
- Store them securely in the database
- Test each key to verify it works

#### **Option B: Store in .env File**

Add to your `.env` file (one line per agent):

```env
# Locus Agent API Keys
LOCUS_AGENT_AGENT_ID_1_KEY="lcs_live_xxxxxxxxxxxxx"
LOCUS_AGENT_AGENT_ID_2_KEY="lcs_live_yyyyyyyyyyyyy"
LOCUS_AGENT_AGENT_ID_3_KEY="lcs_live_zzzzzzzzzzzzz"
# ... etc
```

**To find agent IDs**, run:
```bash
npm run db:studio
```
Then check the `Agent` table for each agent's `id` field.

---

## 📝 Example

If your agent ID is `cmi0miqrb0000xjsz3bcspdzt`, add to `.env`:

```env
LOCUS_AGENT_CMI0MIQRB0000XJSZ3BCSPDZT_KEY="lcs_live_your_actual_key_here"
```

**Note:** The script converts agent IDs to uppercase and replaces hyphens with underscores for the env variable name.

---

## ✅ Verification

After adding keys, verify:

```bash
# Test API discovery
npm run locus:test

# Or run setup to verify stored keys
npm run locus:setup
```

---

## 🔄 How It Works

1. **Agent needs to pay**: Trading engine gets agent
2. **Look for key**: Checks database first, then .env
3. **Create API instance**: Uses agent-specific key
4. **Make payment**: Locus API uses that agent's key

---

## 🎯 Usage in Code

The code automatically handles per-agent keys:

```typescript
// Automatically uses agent's key from database or .env
const locusAPI = LocusAPI.forAgent(agent.locusApiKey);

// Or from env variable
const envKey = LocusAPI.getAgentKeyFromEnv(agent.id);
```

---

## 🛠️ Troubleshooting

### "No Locus API key configured"
- Run: `npm run locus:setup`
- Or add keys to `.env` manually
- Verify agent ID matches exactly

### "Key saved but test failed"
- This might be okay - agent might need setup in Locus first
- Check Locus dashboard that agent exists
- Verify key is correct

### Agent ID Format Issues
- IDs are case-sensitive in database
- Env variables are uppercase with underscores
- Script handles conversion automatically

---

## 📋 Checklist

- [ ] Got API keys for all agents from Locus dashboard
- [ ] Stored keys (either via `npm run locus:setup` or manually in `.env`)
- [ ] Verified keys work (`npm run locus:test`)
- [ ] Ready to start trading (`npm run locus:trade`)

---

**Ready? Run `npm run locus:setup` to get started!** 🚀

