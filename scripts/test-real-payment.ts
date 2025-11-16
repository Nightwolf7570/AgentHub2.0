// Test script to verify $0.01 real payment works
import { readFileSync } from 'fs';
import { join } from 'path';

// Load .env file FIRST, before importing locusMCP (which reads env vars in constructor)
try {
  const envFile = readFileSync(join(process.cwd(), '.env'), 'utf-8');
  envFile.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const match = trimmed.match(/^([^=]+)=(.*)$/);
      if (match) {
        // Remove quotes if present and trim whitespace
        const value = match[2].replace(/^["']|["']$/g, '').trim();
        process.env[match[1].trim()] = value;
      }
    }
  });
  console.log('✅ Loaded .env file\n');
} catch (e) {
  console.log('⚠️  Could not load .env file:', e);
  console.log('Make sure .env file exists in the project root\n');
}

// NOW import locusMCP (after .env is loaded)
import { locusMCP } from '../src/lib/locus-mcp';
import { prisma } from '../src/lib/prisma';

async function testRealPayment() {
  console.log('🧪 Testing Real Payment of $0.01\n');

  // Debug: Show what we loaded
  console.log('📋 Environment variables loaded:');
  console.log(`   ENABLE_REAL_PAYMENTS: ${process.env.ENABLE_REAL_PAYMENTS || 'NOT SET'}`);
  
  const clientId = process.env.LOCUS_CLIENT_ID || '';
  const clientSecret = process.env.LOCUS_CLIENT_SECRET || '';
  
  console.log(`   LOCUS_CLIENT_ID: ${clientId ? clientId.substring(0, 15) + '...' + clientId.substring(clientId.length - 5) : 'NOT SET'}`);
  console.log(`   LOCUS_CLIENT_ID length: ${clientId.length}`);
  console.log(`   LOCUS_CLIENT_ID has whitespace: ${/\s/.test(clientId)}`);
  console.log(`   LOCUS_CLIENT_SECRET: ${clientSecret ? clientSecret.substring(0, 10) + '...' + clientSecret.substring(clientSecret.length - 5) : 'NOT SET'}`);
  console.log(`   LOCUS_CLIENT_SECRET length: ${clientSecret.length}`);
  console.log(`   LOCUS_CLIENT_SECRET has whitespace: ${/\s/.test(clientSecret)}`);
  console.log('');
  
  // Show expected values from user
  console.log('📝 Expected credentials:');
  console.log(`   Expected Client ID: 2gao7kp1j849bh29ttuu9ca01n`);
  console.log(`   Expected Client Secret: on8mtt1toccj4dkmi8128j3gqrmd7ljb9if70fggh27i7i7e0ra`);
  console.log(`   Client ID matches: ${clientId === '2gao7kp1j849bh29ttuu9ca01n'}`);
  console.log(`   Client Secret matches: ${clientSecret === 'on8mtt1toccj4dkmi8128j3gqrmd7ljb9if70fggh27i7i7e0ra'}`);
  console.log('');

  // Check if real payments are enabled
  if (process.env.ENABLE_REAL_PAYMENTS !== 'true') {
    console.log('❌ ENABLE_REAL_PAYMENTS is not set to "true"');
    console.log('Add ENABLE_REAL_PAYMENTS=true to .env');
    process.exit(1);
  }

  // Check if Locus is configured - using the variables already declared above
  if (!clientId || !clientSecret) {
    console.log('❌ Locus MCP not configured!');
    console.log('Missing credentials in environment:');
    console.log(`   LOCUS_CLIENT_ID: ${clientId ? 'SET (' + clientId.substring(0, 10) + '...)' : 'NOT SET'}`);
    console.log(`   LOCUS_CLIENT_SECRET: ${clientSecret ? 'SET (' + clientSecret.substring(0, 10) + '...)' : 'NOT SET'}`);
    console.log('\nAdd to .env:');
    console.log('LOCUS_CLIENT_ID="your_client_id"');
    console.log('LOCUS_CLIENT_SECRET="your_client_secret"');
    process.exit(1);
  }

  // The locusMCP.isConfigured() checks the same thing, but it might be checking
  // before the .env is loaded. Since we've already verified above, we can proceed.
  console.log('✅ Locus credentials found in environment\n');

  try {
    // Get current balance
    console.log('📊 Checking current balance...');
    const balanceInfo = await locusMCP.getBalance();
    console.log(`   Current balance: $${balanceInfo.balance.toFixed(2)} USDC`);
    console.log(`   Budget: $${balanceInfo.budget.toFixed(2)} USDC`);
    console.log(`   Spent: $${balanceInfo.spent.toFixed(2)} USDC\n`);

    if (balanceInfo.balance < 0.01) {
      console.log('❌ Insufficient balance! Need at least $0.01 USDC');
      console.log('\n📝 To fund your account:');
      console.log('1. Go to https://paywithlocus.com');
      console.log('2. Log in to your Locus account');
      console.log('3. Add USDC to your account');
      console.log('4. Run this test again: npm run test:payment');
      process.exit(1);
    }

    // Get a test seller wallet address from database
    console.log('🔍 Finding a test seller...');
    const allAgents = await prisma.agent.findMany({
      where: {
        type: { in: ['seller', 'both'] },
      },
    });
    const seller = allAgents.find(a => a.walletAddress && a.walletAddress.trim() !== '');

    if (!seller || !seller.walletAddress) {
      console.log('❌ No seller with wallet address found in database');
      console.log('Create an agent with type "seller" or "both" first');
      process.exit(1);
    }

    console.log(`   Found seller: ${seller.name}`);
    console.log(`   Wallet: ${seller.walletAddress}\n`);

    // Make test payment of $0.01
    const testAmount = 0.01;
    console.log(`💰 Attempting REAL payment of $${testAmount} USDC...`);
    console.log(`🔴 THIS IS A REAL BLOCKCHAIN TRANSACTION - REAL USDC WILL BE CHARGED 🔴\n`);

    const paymentResult = await locusMCP.sendPayment({
      agentId: 'test-agent',
      recipientAgentId: seller.id,
      recipientAddress: seller.walletAddress,
      amount: testAmount,
      description: 'Test payment - $0.01 verification',
      metadata: {
        test: true,
        purpose: 'Verify real payment system',
      },
    });

    if (!paymentResult.success) {
      console.log(`❌ Payment failed: ${paymentResult.error}`);
      process.exit(1);
    }

    console.log(`\n✅✅✅ REAL PAYMENT SUCCESSFUL! ✅✅✅`);
    console.log(`   Amount charged: $${testAmount} USDC`);
    if (paymentResult.txHash) {
      console.log(`   🔗 TX Hash: ${paymentResult.txHash}`);
    }
    if (paymentResult.transactionId) {
      console.log(`   🆔 Transaction ID: ${paymentResult.transactionId}`);
    }

    // Check balance again
    console.log('\n📊 Checking balance after payment...');
    const newBalanceInfo = await locusMCP.getBalance();
    console.log(`   New balance: $${newBalanceInfo.balance.toFixed(2)} USDC`);
    console.log(`   New spent: $${newBalanceInfo.spent.toFixed(2)} USDC`);
    
    const expectedBalance = balanceInfo.balance - testAmount;
    const balanceDiff = Math.abs(newBalanceInfo.balance - expectedBalance);
    
    if (balanceDiff < 0.001) {
      console.log(`\n✅ Balance verification: SUCCESS`);
      console.log(`   Expected: $${expectedBalance.toFixed(2)}`);
      console.log(`   Actual: $${newBalanceInfo.balance.toFixed(2)}`);
      console.log(`   Difference: $${balanceDiff.toFixed(4)}`);
    } else {
      console.log(`\n⚠️  Balance verification: Mismatch`);
      console.log(`   Expected: $${expectedBalance.toFixed(2)}`);
      console.log(`   Actual: $${newBalanceInfo.balance.toFixed(2)}`);
      console.log(`   Difference: $${balanceDiff.toFixed(4)}`);
      console.log(`   (Note: There may be transaction fees)`);
    }

    console.log('\n✅ Test complete! Check your Locus account to verify $0.01 was deducted.');
    await prisma.$disconnect();
  } catch (error) {
    console.error('❌ Test failed:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

testRealPayment();

