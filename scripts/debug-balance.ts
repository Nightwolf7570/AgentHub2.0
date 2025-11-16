// Debug script to check balance and see what's happening
import { readFileSync } from 'fs';
import { join } from 'path';

// Load .env file FIRST
try {
  const envFile = readFileSync(join(process.cwd(), '.env'), 'utf-8');
  envFile.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const match = trimmed.match(/^([^=]+)=(.*)$/);
      if (match) {
        const value = match[2].replace(/^["']|["']$/g, '');
        process.env[match[1]] = value;
      }
    }
  });
  console.log('✅ Loaded .env file\n');
} catch (e) {
  console.log('⚠️  Could not load .env file:', e);
}

// NOW import locusMCP
import { locusMCP } from '../src/lib/locus-mcp';

async function debugBalance() {
  console.log('🔍 Debugging Balance Check...\n');

  console.log('📋 Environment variables:');
  console.log(`   LOCUS_CLIENT_ID: ${process.env.LOCUS_CLIENT_ID || 'NOT SET'}`);
  console.log(`   LOCUS_CLIENT_SECRET: ${process.env.LOCUS_CLIENT_SECRET ? process.env.LOCUS_CLIENT_SECRET.substring(0, 15) + '...' : 'NOT SET'}`);
  console.log('');

  console.log('🔧 LocusMCP configuration:');
  console.log(`   isConfigured(): ${locusMCP.isConfigured()}`);
  console.log('');

  try {
    console.log('📊 Getting payment context...');
    // Get the raw result directly from the MCP tool
    const client = (locusMCP as any).client;
    if (client) {
      const tools = await client.getTools();
      const getContextTool = tools.find((t: any) => t.name === 'get_payment_context');
      if (getContextTool) {
        console.log('   Calling get_payment_context tool directly...');
        const rawResult = await getContextTool.invoke({});
        console.log('   Raw tool result (type):', typeof rawResult);
        console.log('   Raw tool result:', rawResult);
        console.log('');
      }
    }
    const context = await locusMCP.getPaymentContext();
    console.log('   Parsed context:', JSON.stringify(context, null, 2));
    console.log('');

    console.log('💰 Getting balance...');
    const balance = await locusMCP.getBalance();
    console.log('   Balance result:', JSON.stringify(balance, null, 2));
    console.log('');

    console.log('📈 Summary:');
    console.log(`   Balance: $${balance.balance.toFixed(2)}`);
    console.log(`   Budget: $${balance.budget.toFixed(2)}`);
    console.log(`   Spent: $${balance.spent.toFixed(2)}`);
    console.log('');

    if (balance.balance > 0) {
      console.log('✅ Account has funds!');
    } else {
      console.log('⚠️  Account balance is $0.00');
      console.log('   This might mean:');
      console.log('   1. The credentials are for a different project');
      console.log('   2. The balance is in a different account/wallet');
      console.log('   3. The balance needs to be checked in the Locus dashboard');
    }
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    console.error('   Stack:', error.stack);
  }
}

debugBalance().catch(console.error);

