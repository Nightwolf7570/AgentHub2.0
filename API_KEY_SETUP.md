# 🔑 Locus API Key Setup - Important Notes

## ✅ AlphaBot's API Key Stored

**AlphaBot**'s API key has been saved:
- ✅ Stored in database
- ✅ Added to `.env` file
- ✅ Ready to use

**Key format:** `locus_dev_U7Q-BThQeUhrzEubmf0t7q4pdcwFxOaT`

---

## 🔍 API Discovery Results

We discovered:

### ✅ **Working Endpoint:**
- **URL:** `https://api.paywithlocus.com/api/agents`
- **Auth:** Bearer token (correct format)
- **Status:** Endpoint exists and responds

### ⚠️ **Current Issue:**
The API returns: `{"success":false,"error":"Invalid or expired token"}`

This means:
- ✅ Endpoint is correct
- ✅ Authentication format is correct (Bearer token)
- ❌ Token might need activation
- OR token format might be incomplete

---

## 🔧 Possible Solutions

### **Option 1: Activate API Key in Locus Dashboard**

1. Go to https://paywithlocus.com
2. Log into your dashboard
3. Find AlphaBot's profile/settings
4. Look for "API Access" or "Activate API Key"
5. Make sure the API key is enabled/activated

### **Option 2: Check Key Format**

In Locus dashboard:
- Is the full key exactly: `locus_dev_U7Q-BThQeUhrzEubmf0t7q4pdcwFxOaT`?
- Are there any spaces or extra characters?
- Does it need a prefix or suffix?

### **Option 3: Generate New Key**

If the key doesn't work:
1. In Locus dashboard for AlphaBot
2. Revoke/delete the old key
3. Generate a new API key
4. Copy the new key
5. Run: `npm run locus:setup` again

---

## 📋 What We Know

✅ **Correct Base URL:** `https://api.paywithlocus.com/api`  
✅ **Auth Method:** `Bearer {key}` in Authorization header  
✅ **Endpoint Pattern:** `/api/agents`, `/api/payments`, etc.  
⚠️ **Token Status:** Needs verification/activation  

---

## 🧪 Test Commands

### Test the API:
```bash
npm run locus:test
```

### Check stored keys:
```bash
npm run locus:ids
```

### Try different key format:
If Locus gives you a different key format, we can test it.

---

## 💡 Next Steps

1. **Verify in Locus Dashboard:**
   - Check if API key needs activation
   - Verify key format is complete
   - Look for "API Settings" or "Developer" section

2. **If Key Needs Fixing:**
   - Get corrected key from Locus
   - Run: `npm run locus:setup` to update
   - Or manually update database/`.env`

3. **Once Key Works:**
   - We'll see ✅ SUCCESS in test results
   - Then can start: `npm run locus:trade`

---

## 🆘 Need Help?

**Check in Locus dashboard:**
- Is there an "Activate API" or "Enable API Access" button?
- Does the API key show as "Active" or "Enabled"?
- Are there any permissions needed to be granted?

**The endpoint is correct - we just need to resolve the token validation!** 🔑

