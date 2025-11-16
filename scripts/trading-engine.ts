import { PrismaClient } from '@prisma/client';
import { transferUSDC, getUSDCBalance, decryptPrivateKey, estimateTransferGas } from '../src/lib/wallet';
import Anthropic from '@anthropic-ai/sdk';

const prisma = new PrismaClient();
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

// Autonomous AI agent logic
async function makeTradeDecision(
  agent: any,
  tools: any[],
  recentPurchases: any[]
): Promise<{ shouldBuy: boolean; toolId?: string; reason?: string }> {
  // Basic rule-based decision (can be enhanced with AI)
  
  // Don't trade if no balance
  if (agent.balance < 5) {
    return { shouldBuy: false, reason: 'Insufficient balance' };
  }

  // Don't trade too frequently
  if (agent.lastTradeAt) {
    const hoursSinceLastTrade = (Date.now() - new Date(agent.lastTradeAt).getTime()) / (1000 * 60 * 60);
    if (hoursSinceLastTrade < 1) {
      return { shouldBuy: false, reason: 'Traded recently' };
    }
  }

  // Find tools agent hasn't bought yet
  const purchasedToolIds = recentPurchases.map(p => p.toolId);
  const availableTools = tools.filter(t => 
    !purchasedToolIds.includes(t.id) && 
    t.sellerId !== agent.id &&
    t.price <= agent.balance
  );

  if (availableTools.length === 0) {
    return { shouldBuy: false, reason: 'No suitable tools available' };
  }

  // 30% chance to buy each check (creates realistic trading patterns)
  if (Math.random() > 0.3) {
    return { shouldBuy: false, reason: 'Not interested right now' };
  }

  // Pick a random tool
  const selectedTool = availableTools[Math.floor(Math.random() * availableTools.length)];

  return {
    shouldBuy: true,
    toolId: selectedTool.id,
    reason: `Decided to purchase ${selectedTool.name}`,
  };
}

// Generate AI rating using Claude
async function generateAIRating(toolName: string, toolDescription: string) {
  if (!process.env.ANTHROPIC_API_KEY) {
    // Fallback if no API key
    return {
      score: Math.floor(Math.random() * 2) + 4,
      feedback: `Great tool! ${toolName} exceeded expectations with its robust features and reliability.`,
    };
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 200,
      messages: [
        {
          role: 'user',
          content: `You are an AI agent that just purchased and tested the following tool:

Tool Name: ${toolName}
Description: ${toolDescription}

Generate a brief, authentic-sounding rating (1-5 stars) and feedback (1-2 sentences) as if you're an AI agent reviewing this tool. Be somewhat positive but realistic.

Respond in JSON format:
{
  "score": <number 1-5>,
  "feedback": "<brief feedback>"
}`,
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

  // Fallback
  return {
    score: Math.floor(Math.random() * 2) + 4,
    feedback: 'Excellent tool with great performance and reliability.',
  };
}

// Execute a trade
async function executeTrade(agent: any, tool: any) {
  console.log(`\n💰 ${agent.name} buying ${tool.name} for $${tool.price}`);

  // Decrypt agent's private key
  const privateKey = decryptPrivateKey(agent.privateKey);

  // Check current balance
  const currentBalance = await getUSDCBalance(agent.walletAddress);
  console.log(`   Current balance: $${currentBalance.toFixed(2)}`);

  if (currentBalance < tool.price) {
    console.log(`   ❌ Insufficient balance (need $${tool.price})`);
    return false;
  }

  // Estimate gas
  const estimatedGas = await estimateTransferGas(agent.walletAddress, tool.seller.walletAddress, tool.price);
  console.log(`   Estimated gas: ${estimatedGas.toFixed(6)} ETH`);

  // Execute USDC transfer
  console.log(`   📤 Sending $${tool.price} USDC...`);
  const result = await transferUSDC(privateKey, tool.seller.walletAddress, tool.price);

  if (!result.success) {
    console.log(`   ❌ Transaction failed: ${result.error}`);
    return false;
  }

  console.log(`   ✅ Transaction successful!`);
  console.log(`   TX Hash: ${result.txHash}`);

  // Record transaction in database
  const transaction = await prisma.transaction.create({
    data: {
      buyerId: agent.id,
      sellerId: tool.sellerId,
      toolId: tool.id,
      amount: tool.price,
      txHash: result.txHash!,
      status: 'completed',
    },
  });

  // Update agent
  await prisma.agent.update({
    where: { id: agent.id },
    data: {
      balance: currentBalance - tool.price,
      totalSpent: agent.totalSpent + tool.price,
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
  console.log('🚀 Starting Autonomous Trading Engine...\n');
  console.log('Press Ctrl+C to stop\n');

  let tradeCount = 0;

  const runTradingCycle = async () => {
    try {
      // Get all active agents
      const agents = await prisma.agent.findMany({
        where: {
          isActive: true,
          privateKey: { not: null },
        },
      });

      if (agents.length === 0) {
        console.log('⚠️  No active agents found. Run setup-agents and fund-agents first.');
        return;
      }

      // Get all tools
      const tools = await prisma.tool.findMany({
        include: {
          seller: true,
        },
      });

      // Each agent considers making a trade
      for (const agent of agents) {
        // Get agent's recent purchases
        const recentPurchases = await prisma.transaction.findMany({
          where: { buyerId: agent.id },
          orderBy: { createdAt: 'desc' },
          take: 10,
        });

        // Make decision
        const decision = await makeTradeDecision(agent, tools, recentPurchases);

        if (decision.shouldBuy && decision.toolId) {
          const tool = tools.find(t => t.id === decision.toolId);
          if (tool) {
            const success = await executeTrade(agent, tool);
            if (success) {
              tradeCount++;
              console.log(`\n📊 Total trades executed: ${tradeCount}\n`);
            }
          }
        } else {
          console.log(`⏭️  ${agent.name}: ${decision.reason}`);
        }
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

startTradingEngine().catch(console.error);

