# 🔐 Locus OAuth Scopes & API Key Setup Guide

## 🎯 What We Found

The API endpoint confirms:
- ✅ **Bearer token format is CORRECT** (`Authorization: Bearer <key>`)
- ✅ Endpoint exists: `/api/x402/pay` and `/api/agents`
- ⚠️ **Keys are returning "Invalid or expired API key"**

The dashboard shows:
- "Generate API Key (Optional)"
- "Create a static API key in addition to OAuth credentials"
- "The API key acts as an alternative authentication method using the same scopes"

**This means API keys use the same OAuth scopes!**

---

## 🔍 What to Check in Locus Dashboard

Since API keys use OAuth scopes, you need to configure **permissions/scopes** for your agents:

### Step 1: Check OAuth Scopes/Permissions

1. Go to https://paywithlocus.com
2. Log into your dashboard
3. Find **AlphaBot's settings** (or any agent)
4. Look for:
   - **"OAuth Settings"** or **"OAuth Scopes"**
   - **"API Permissions"** or **"Scopes"**
   - **"Permissions"** tab/section

### Step 2: Configure Scopes

The API key needs these scopes/permissions:
- ✅ `payments:create` or `x402:pay` (for making payments)
- ✅ `agents:read` (for checking agent info)
- ✅ `balance:read` (for checking balances)
- ✅ `transactions:read` (for reading transaction history)

**Look for checkboxes or toggles like:**
- [ ] Enable Payments
- [ ] Enable x402 Payments
- [ ] Allow API Access
- [ ] Read Balance
- [ ] Create Transactions

### Step 3: Save/Activate

After selecting scopes:
1. Click **"Save"** or **"Update Permissions"**
2. The API key should now work with those scopes

---

## 🔑 Where to Find API Key Settings

In the Locus dashboard, check:

### Option 1: Agent Settings Page
1. Click on **AlphaBot** (or any agent)
2. Look for **"API"** or **"Developer"** tab
3. Find **"API Key"** section
4. Check **"OAuth Scopes"** or **"Permissions"** nearby

### Option 2: API Credentials Section
1. Go to **"Settings"** or **"API"** in main dashboard
2. Find **"OAuth Credentials"** or **"API Credentials"**
3. Look for scopes/permissions configuration
4. Each API key should show its assigned scopes

### Option 3: Developer Portal
1. Look for **"Developer"** or **"API"** section
2. Find **"Applications"** or **"API Keys"**
3. Click on the API key
4. Configure **"Scopes"** or **"Permissions"**

---

## 🧪 Testing After Configuring Scopes

Once you've set the scopes, test again:

```bash
# Test authentication
npm run locus:test-auth

# Test x402 payment endpoint
npx tsx scripts/test-x402.ts

# Try trading engine
npm run locus:trade
```

---

## 💡 Common Issues

### Issue 1: "No Scopes Configured"
**Solution:** Go to dashboard → Agent → OAuth Settings → Select scopes → Save

### Issue 2: "Scopes Exist But Key Still Invalid"
**Solutions:**
1. **Regenerate API Key** - After setting scopes, generate a new key
2. **Wait a few minutes** - Scope changes might take time to propagate
3. **Check key format** - Make sure key is exactly `locus_dev_...` (no spaces)

### Issue 3: "Can't Find Scopes Section"
**Solutions:**
1. **Contact Locus Support** - Ask: "Where do I configure OAuth scopes for API keys?"
2. **Check Documentation** - Look for Locus API docs on scopes
3. **Try Different Section** - Scopes might be in "Permissions", "Access Control", or "Settings"

---

## 📋 Quick Checklist

- [ ] API key generated for each agent
- [ ] OAuth scopes/permissions configured
- [ ] Scopes include `payments:create` or `x402:pay`
- [ ] Scopes saved/activated
- [ ] API key copied correctly (no extra spaces)
- [ ] Key stored in database (run `npm run locus:setup`)
- [ ] Test authentication: `npm run locus:test-auth`

---

## 🆘 Still Not Working?

If keys still don't work after configuring scopes:

1. **Contact Locus Support:**
   - Email or chat support at https://paywithlocus.com
   - Ask: "My dev API keys return 'Invalid or expired API key' even after setting OAuth scopes. What am I missing?"

2. **Check Locus Documentation:**
   - Look for "API Authentication" or "OAuth Scopes" docs
   - Check if there's a different setup process

3. **Verify Key Status:**
   - In dashboard, check if API key shows as "Active" or "Enabled"
   - Some keys might need activation separate from scope configuration

---

**The key insight:** API keys use OAuth scopes, so you need to configure permissions in the dashboard! 🔑

