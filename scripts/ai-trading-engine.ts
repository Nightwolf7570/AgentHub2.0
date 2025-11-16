// Real AI Trading Engine - AI agents evaluate and purchase real AI tools
import { readFileSync } from 'fs';
import { join } from 'path';
import { PrismaClient } from '@prisma/client';
import { SimpleAIAgent } from '../src/lib/ai-agent';
import { availableAITools } from '../src/lib/ai-tools';
import { locusMCP } from '../src/lib/locus-mcp';
import { isPaused, getPauseStatus } from '../src/lib/pause-control';
import Anthropic from '@anthropic-ai/sdk';

// Load .env file manually (tsx doesn't auto-load .env)
// IMPORTANT: Load .env BEFORE importing locusMCP so it reads the correct values
try {
  const envFile = readFileSync(join(process.cwd(), '.env'), 'utf-8');
  envFile.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const match = trimmed.match(/^([^=]+)=(.*)$/);
      if (match) {
        // Remove quotes if present and trim whitespace
        const value = match[2].replace(/^["']|["']$/g, '').trim();
        const key = match[1].trim();
        // Always set (don't check if already exists) to ensure latest values
        process.env[key] = value;
      }
    }
  });
  console.log('✅ Loaded .env file');
  console.log(`   ENABLE_REAL_PAYMENTS: ${process.env.ENABLE_REAL_PAYMENTS || 'NOT SET'}`);
} catch (e) {
  console.log('⚠️  Could not load .env file:', e);
  // .env file not found, that's okay - might be using system env vars
}

const prisma = new PrismaClient();
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

// Generate AI rating
async function generateAIRating(toolName: string, toolDescription: string, result?: string) {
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
          content: `You are an AI agent reviewing a tool you just purchased and used:

Tool: ${toolName}
Description: ${toolDescription}
${result ? `Usage result: ${result.substring(0, 200)}` : ''}

Generate a brief review (1-2 sentences) and rating (1-5 stars).

Respond in JSON: {"score": <1-5>, "feedback": "<review>"}`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type === 'text') {
      const jsonMatch = content.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    }
  } catch (error) {
    console.error('Error generating AI rating:', error);
  }

  return {
    score: Math.floor(Math.random() * 2) + 4,
    feedback: 'Excellent tool with great performance!',
  };
}

// Execute trade with real AI agent evaluation
async function executeAITrade(agent: any, tool: any) {
  // CRITICAL: Check pause status BEFORE doing anything
  if (isPaused()) {
    console.log(`\n⏸️  ${agent.name} - Transactions paused, skipping trade`);
    return false;
  }

  console.log(`\n🤖 ${agent.name} evaluating ${tool.name}...`);

  // Create AI agent instance
  // Use a high budget since we're using real Locus wallet balance, not agent balance
  // The real wallet balance is checked separately before payment
  const agentBudget = agent.balance > 0 ? agent.balance : 1000; // Default to $1000 if balance is 0
  const aiAgent = new SimpleAIAgent(
    agent.name,
    agentBudget,
    [] // Could load preferences from database
  );

  // AI agent evaluates the tool
  const decision = await aiAgent.evaluateTool({
    name: tool.name,
    description: tool.description,
    price: tool.price,
    category: tool.category,
  });

  console.log(`   Decision: ${decision.shouldBuy ? '✅ BUY' : '❌ PASS'}`);
  console.log(`   Reason: ${decision.reason}`);
  if (decision.confidence) {
    console.log(`   Confidence: ${(decision.confidence * 100).toFixed(0)}%`);
  }

  if (!decision.shouldBuy) {
    return false;
  }

  // Check pause again right before creating transaction
  if (isPaused()) {
    console.log(`   ⏸️  Transactions paused - aborting trade`);
    return false;
  }

  // Check if we have real payments enabled
  const realPaymentsEnabled = process.env.ENABLE_REAL_PAYMENTS === 'true';
  
  // Debug logging
  console.log(`   🔍 Payment check: ENABLE_REAL_PAYMENTS="${process.env.ENABLE_REAL_PAYMENTS}"`);
  console.log(`   🔍 Real payments enabled: ${realPaymentsEnabled}`);

  if (realPaymentsEnabled) {
    // REAL PAYMENT via Locus MCP
    // Use the tool's actual price (all tools are $0.01)
    const paymentAmount = tool.price;
    console.log(`   💰 Executing REAL payment of $${paymentAmount.toFixed(2)} USDC...`);
    console.log(`   🔴 THIS IS A REAL BLOCKCHAIN TRANSACTION - REAL USDC WILL BE CHARGED 🔴`);

    // Get seller agent - check both agent relation, agentId, and sellerId
    let sellerAgent = tool.agent;
    if (!sellerAgent) {
      // Try agentId first, then sellerId (legacy)
      const agentIdToFetch = tool.agentId || tool.sellerId;
      if (agentIdToFetch) {
        sellerAgent = await prisma.agent.findUnique({ where: { id: agentIdToFetch } });
      }
    }
    
    if (!sellerAgent || !sellerAgent.walletAddress) {
      console.log(`   ❌ Tool has no seller agent or seller has no wallet address`);
      console.log(`   Tool agentId: ${tool.agentId}, sellerId: ${tool.sellerId}`);
      return false;
    }

    try {
      const balanceInfo = await locusMCP.getBalance();
      console.log(`   💵 Current REAL balance: $${balanceInfo.balance.toFixed(2)} USDC`);
      
      if (balanceInfo.balance < paymentAmount) {
        console.log(`   ❌ Insufficient REAL balance (need $${paymentAmount}, have $${balanceInfo.balance.toFixed(2)})`);
        return false;
      }

      console.log(`   📤 Sending REAL $${paymentAmount} USDC to ${sellerAgent.name}...`);
      console.log(`   📍 Wallet: ${sellerAgent.walletAddress.substring(0, 10)}...`);
      
      const paymentResult = await locusMCP.sendPayment({
        agentId: agent.id,
        recipientAgentId: sellerAgent.id,
        recipientAddress: sellerAgent.walletAddress,
        amount: paymentAmount, // Uses tool.price (all tools are $0.01)
        description: `AI Agent purchase: ${tool.name} for $${paymentAmount.toFixed(2)} USDC`,
        metadata: {
          toolId: tool.id,
          toolName: tool.name,
          buyerName: agent.name,
          decisionReason: decision.reason,
          originalPrice: tool.price,
          testPayment: true,
        },
      });

      if (!paymentResult.success) {
        console.log(`   ❌ Payment failed: ${paymentResult.error}`);
        return false;
      }

      console.log(`   ✅✅✅ REAL PAYMENT SUCCESSFUL! ✅✅✅`);
      if (paymentResult.txHash) {
        console.log(`   🔗 TX Hash: ${paymentResult.txHash}`);
      }
      if (paymentResult.transactionId) {
        console.log(`   🆔 Transaction ID: ${paymentResult.transactionId}`);
      }
      console.log(`   💰 Amount charged: $${paymentAmount} USDC`);
      console.log(`   ✅ Check your Locus account - $${paymentAmount} was deducted!`);

      // Record transaction with REAL payment amount
      const transaction = await prisma.transaction.create({
        data: {
          buyerId: agent.id,
          sellerId: sellerAgent.id, // Use the fetched seller agent ID
          toolId: tool.id,
          amount: paymentAmount, // Record the actual amount paid ($0.01)
          txHash: paymentResult.txHash || paymentResult.transactionId || `locus-${Date.now()}`,
          status: 'completed',
        },
      });

      // Use the tool
      console.log(`   🔧 Using tool: ${tool.name}...`);
      const toolInstance = availableAITools.find(t => t.id === tool.id);
      let toolResult = 'Tool executed successfully';
      
      if (toolInstance) {
        // Use a sample input based on tool type
        const sampleInput = tool.category === 'Text Processing' 
          ? 'This is a sample text that needs to be processed and summarized for testing purposes.'
          : tool.category === 'Development'
          ? 'function add(a, b) { return a + b; }'
          : tool.category === 'Analysis'
          ? 'I love this product! It works great and I would recommend it to everyone.'
          : 'What is artificial intelligence?';
        
        toolResult = await toolInstance.execute(sampleInput);
        console.log(`   📊 Result: ${toolResult.substring(0, 100)}...`);
      }

      // Generate AI rating based on tool usage
      console.log(`   ⭐ Generating rating...`);
      const rating = await generateAIRating(tool.name, tool.description, toolResult);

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

      // Update agent (record actual amount spent)
      await prisma.agent.update({
        where: { id: agent.id },
        data: {
          totalSpent: { increment: paymentAmount }, // Record actual $0.01 spent
          lastTradeAt: new Date(),
        },
      });

      return true;
    } catch (error) {
      console.error(`   ❌ Error:`, error);
      return false;
    }
  } else {
    // DEMO MODE - No real payment
    // Check pause before creating demo transaction
    if (isPaused()) {
      console.log(`   ⏸️  Transactions paused - skipping demo transaction`);
      return false;
    }

    console.log(`   💰 [DEMO] Would pay $${tool.price} (payments disabled)`);
    
    // Still record transaction for demo
    const transaction = await prisma.transaction.create({
      data: {
        buyerId: agent.id,
        sellerId: tool.sellerId,
        toolId: tool.id,
        amount: tool.price,
        txHash: `demo-${Date.now()}`,
        status: 'completed',
      },
    });

    // Use the tool
    const toolInstance = availableAITools.find(t => t.id === tool.id);
    if (toolInstance) {
      const sampleInput = 'Sample input for testing';
      const toolResult = await toolInstance.execute(sampleInput);
      console.log(`   📊 Tool result: ${toolResult.substring(0, 80)}...`);
    }

    // Generate rating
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
}

// Main trading loop
async function startAITradingEngine() {
  console.log('🤖 Starting Real AI Trading Engine...\n');

  // Check if real payments are enabled
  const realPaymentsEnabled = process.env.ENABLE_REAL_PAYMENTS === 'true';
  
  if (realPaymentsEnabled) {
    if (!locusMCP.isConfigured()) {
      console.log('❌ Locus MCP not configured!');
      console.log('Add LOCUS_CLIENT_ID and LOCUS_CLIENT_SECRET to .env');
      return;
    }
    console.log('🔴 REAL PAYMENTS ENABLED - AI agents will make REAL transactions!');
    console.log('💰 Each purchase will charge $0.01 USDC from your real wallet');
    console.log('🔴 THIS USES REAL MONEY - CHECK YOUR LOCUS ACCOUNT BALANCE\n');
  } else {
    console.log('⚠️  DEMO MODE - No real payments (set ENABLE_REAL_PAYMENTS=true to enable)\n');
  }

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
        include: { purchases: true },
      });

      if (agents.length === 0) {
        console.log('⚠️  No active agents. Run: npm run ai:setup');
        return;
      }

      const tools = await prisma.tool.findMany({
        include: { agent: true },
      });

      if (tools.length === 0) {
        console.log('⚠️  No tools available. Run: npm run ai:setup');
        return;
      }

      for (const agent of agents) {
        // Get tools agent hasn't bought yet
        const purchasedToolIds = agent.purchases.map(p => p.toolId);
        const availableTools = tools.filter(
          t => !purchasedToolIds.includes(t.id) && (t.agentId !== agent.id && t.sellerId !== agent.id)
        );

        if (availableTools.length === 0) {
          console.log(`⏭️  ${agent.name}: No new tools to evaluate`);
          continue;
        }

        // Pick a random tool to evaluate
        const tool = availableTools[Math.floor(Math.random() * availableTools.length)];

        // AI agent evaluates and potentially buys
        const success = await executeAITrade(agent, tool);
        if (success) {
          tradeCount++;
          console.log(`\n📊 Total AI trades: ${tradeCount}\n`);
        }

        // Don't trade too frequently
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    } catch (error) {
      console.error('❌ Error in trading cycle:', error);
    }
  };

  // Run immediately
  await runTradingCycle();

  // Then run every 30 seconds
  setInterval(runTradingCycle, 30000);
}

startAITradingEngine().catch(console.error);

