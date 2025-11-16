import { PrismaClient } from '@prisma/client';
import { locusMCP } from '../src/lib/locus-mcp';
import { isPaused, getPauseStatus } from '../src/lib/pause-control';
import Anthropic from '@anthropic-ai/sdk';

const prisma = new PrismaClient();
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

// Generate AI rating
async function generateAIRating(toolName: string, toolDescription: string) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return {
      score: Math.floor(Math.random() * 2) + 4,
      feedback: `Great tool! ${toolName} exceeded expectations.`,
    };
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 200,
      messages: [
        {
          role: 'user',
          content: `You are an AI agent reviewing a tool you just purchased:

Tool: ${toolName}
Description: ${toolDescription}

Generate a brief review (1-2 sentences) and rating (1-5 stars).

Respond in JSON: {"score": <1-5>, "feedback": "<review>"}`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type === 'text') {
      return JSON.parse(content.text);
    }
  } catch (error) {
    console.error('Error generating AI rating:', error);
  }

  return {
    score: Math.floor(Math.random() * 2) + 4,
    feedback: 'Excellent tool with great performance!',
  };
}

// Make trading decision using MCP
async function makeTradeDecision(agent: any, tools: any[], recentPurchases: any[]) {
  // Check if MCP is configured
  if (!locusMCP.isConfigured()) {
    return { shouldBuy: false, reason: 'Locus MCP not configured (missing OAuth credentials)' };
  }

  try {
    // Get balance from MCP (REAL balance)
    const balanceInfo = await locusMCP.getBalance();
    
    if (balanceInfo.balance < 5) {
      return { shouldBuy: false, reason: `Insufficient balance ($${balanceInfo.balance.toFixed(2)})` };
    }

    if (agent.lastTradeAt) {
      const hoursSince = (Date.now() - new Date(agent.lastTradeAt).getTime()) / (1000 * 60 * 60);
      if (hoursSince < 0.5) {
        return { shouldBuy: false, reason: 'Traded recently' };
      }
    }

    const purchasedToolIds = recentPurchases.map(p => p.toolId);
    const availableTools = tools.filter(t => 
      !purchasedToolIds.includes(t.id) && 
      t.sellerId !== agent.id &&
      t.price <= balanceInfo.balance &&
      t.seller.walletAddress // Must have wallet address for payment
    );

    if (availableTools.length === 0) {
      return { shouldBuy: false, reason: 'No suitable tools' };
    }

    if (Math.random() > 0.3) {
      return { shouldBuy: false, reason: 'Not interested right now' };
    }

    const tool = availableTools[Math.floor(Math.random() * availableTools.length)];
    return {
      shouldBuy: true,
      toolId: tool.id,
      reason: `Purchasing ${tool.name}`,
    };
  } catch (error) {
    console.error(`Error checking balance for ${agent.name}:`, error);
    return { shouldBuy: false, reason: 'Error checking balance' };
  }
}

// Execute REAL trade via Locus MCP
async function executeTrade(agent: any, tool: any) {
  // CRITICAL: Check pause status BEFORE doing anything
  if (isPaused()) {
    console.log(`\n⏸️  ${agent.name} - Transactions paused, skipping trade`);
    return false;
  }

  console.log(`\n💰 ${agent.name} buying ${tool.name} for $${tool.price}`);
  console.log(`   🔴 THIS IS A REAL PAYMENT - REAL USDC ON BASE L2 🔴`);

  if (!tool.seller.walletAddress) {
    console.log(`   ❌ Seller ${tool.seller.name} has no wallet address`);
    return false;
  }

  let paymentResult: any = null;

  try {
    // Get REAL balance from MCP
    const balanceInfo = await locusMCP.getBalance();
    console.log(`   Current REAL balance: $${balanceInfo.balance.toFixed(2)} USDC`);

    if (balanceInfo.balance < tool.price) {
      console.log(`   ❌ Insufficient REAL balance`);
      return false;
    }

    // Execute REAL payment via Locus MCP (REAL blockchain transaction)
    console.log(`   📤 Sending REAL $${tool.price} USDC to ${tool.seller.name}...`);
    console.log(`   📍 Wallet: ${tool.seller.walletAddress.substring(0, 10)}...`);
    
    paymentResult = await locusMCP.sendPayment({
      agentId: agent.id,
      recipientAgentId: tool.sellerId,
      recipientAddress: tool.seller.walletAddress,
      amount: tool.price,
      description: `Purchase of ${tool.name} by ${agent.name}`,
      metadata: {
        toolId: tool.id,
        toolName: tool.name,
        buyerName: agent.name,
        sellerName: tool.seller.name,
      },
    });

    if (!paymentResult.success) {
      console.log(`   ❌ REAL payment failed: ${paymentResult.error}`);
      return false;
    }

    console.log(`   ✅✅✅ REAL PAYMENT SUCCESSFUL! ✅✅✅`);
    if (paymentResult.txHash) {
      console.log(`   🔗 Blockchain TX Hash: ${paymentResult.txHash}`);
      console.log(`   🌐 View on BaseScan: https://basescan.org/tx/${paymentResult.txHash}`);
    } else if (paymentResult.transactionId) {
      console.log(`   📝 Transaction ID: ${paymentResult.transactionId}`);
      console.log(`   ⏳ TX hash will be available once confirmed on-chain`);
    } else {
      console.log(`   ⚠️  Payment succeeded but no transaction ID returned`);
    }
  } catch (error) {
    console.error(`   ❌ Error executing REAL payment:`, error);
    return false;
  }

  // Check pause one more time before creating transaction record
  if (isPaused()) {
    console.log(`   ⏸️  Transactions paused - aborting transaction record`);
    return false;
  }

  // Record in database
  const transaction = await prisma.transaction.create({
    data: {
      buyerId: agent.id,
      sellerId: tool.sellerId,
      toolId: tool.id,
      amount: tool.price,
      txHash: paymentResult?.txHash || paymentResult?.transactionId || `locus-${Date.now()}`,
      status: 'completed',
    },
  });

  // Update agent (balance is managed by Locus, but we track locally)
  await prisma.agent.update({
    where: { id: agent.id },
    data: {
      totalSpent: { increment: tool.price },
      lastTradeAt: new Date(),
    },
  });

  // Update seller
  await prisma.agent.update({
    where: { id: tool.sellerId },
    data: {
      balance: { increment: tool.price },
    },
  });

  // Generate AI rating
  console.log(`   🤖 Generating AI rating...`);
  const rating = await generateAIRating(tool.name, tool.description);
  
  await prisma.rating.create({
    data: {
      transactionId: transaction.id,
      toolId: tool.id,
      agentId: agent.id,
      score: rating.score,
      feedback: rating.feedback,
      aiGenerated: true,
    },
  });

  console.log(`   ⭐ Rated ${rating.score}/5: "${rating.feedback}"`);
  return true;
}

// Main trading loop
async function startTradingEngine() {
  // SAFETY CHECK: Prevent automatic trading unless explicitly enabled
  if (process.env.ENABLE_REAL_PAYMENTS !== 'true') {
    console.log('⚠️  REAL PAYMENTS DISABLED\n');
    console.log('To enable real payments for demos:');
    console.log('1. Add to .env: ENABLE_REAL_PAYMENTS=true');
    console.log('2. Restart the trading engine\n');
    console.log('This prevents accidental payments until you\'re ready for demos.\n');
    return;
  }

  console.log('🚀 Starting Locus-Powered Trading Engine...\n');
  console.log('🔴 REAL PAYMENTS ENABLED - Agents will make REAL transactions!\n');
  
  // Check pause status
  const pauseStatus = getPauseStatus();
  if (pauseStatus.paused) {
    console.log('⏸️  TRANSACTIONS PAUSED');
    console.log(`   Reason: ${pauseStatus.reason}`);
    console.log('   Run: npm run pause:off to resume\n');
  } else {
    console.log('▶️  Transactions ACTIVE\n');
  }
  
  console.log('Press Ctrl+C to stop\n');

  let tradeCount = 0;

  const runTradingCycle = async () => {
    try {
      // Check if transactions are paused
      if (isPaused()) {
        console.log('⏸️  Transactions paused - skipping cycle');
        console.log('   Run: npm run pause:off to resume\n');
        return;
      }

      const agents = await prisma.agent.findMany({
        where: { isActive: true },
      });

      if (agents.length === 0) {
        console.log('⚠️  No active agents. Run locus:setup first.');
        return;
      }

      // Check if MCP is configured (OAuth credentials)
      if (!locusMCP.isConfigured()) {
        console.log('❌ Locus MCP not configured!');
        console.log('Please add to .env:');
        console.log('LOCUS_CLIENT_ID="your_client_id"');
        console.log('LOCUS_CLIENT_SECRET="your_client_secret"');
        console.log('\nOr run: npm run locus:copy-credentials');
        return;
      }

      console.log('✅ Locus MCP configured - using REAL payments\n');

      // Filter to agents with wallet addresses (needed for payments)
      const agentsWithWallets = agents.filter(agent => agent.walletAddress);

      if (agentsWithWallets.length === 0) {
        console.log('⚠️  No agents with wallet addresses configured.');
        console.log('Run: npm run agents:setup');
        return;
      }

      if (agentsWithWallets.length < agents.length) {
        console.log(`⚠️  ${agents.length - agentsWithWallets.length} agents without wallet addresses (skipping)`);
      }

      const tools = await prisma.tool.findMany({
        include: { seller: true },
      });

      for (const agent of agentsWithWallets) {
        const recentPurchases = await prisma.transaction.findMany({
          where: { buyerId: agent.id },
          orderBy: { createdAt: 'desc' },
          take: 10,
        });

        const decision = await makeTradeDecision(agent, tools, recentPurchases);

        if (decision.shouldBuy && decision.toolId) {
          const tool = tools.find(t => t.id === decision.toolId);
          if (tool) {
            const success = await executeTrade(agent, tool);
            if (success) {
              tradeCount++;
              console.log(`\n📊 Total trades: ${tradeCount}\n`);
            }
          }
        } else {
          console.log(`⏭️  ${agent.name}: ${decision.reason}`);
        }
      }
    } catch (error) {
      console.error('❌ Error:', error);
    }
  };

  await runTradingCycle();
  setInterval(runTradingCycle, 30000);
}

startTradingEngine().catch(console.error);

