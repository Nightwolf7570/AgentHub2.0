import { PrismaClient } from '@prisma/client';
import { SimpleAIAgent } from '../src/lib/ai-agent';
import { availableAITools } from '../src/lib/ai-tools';

const prisma = new PrismaClient();

async function setupRealAIAgents() {
  console.log('🤖 Setting up Real AI Agents with Real AI Tools...\n');

  try {
    // Create AI agents with realistic names and clear purposes
    const agentConfigs = [
      {
        name: 'ContentModerator',
        walletAddress: '0x1111111111111111111111111111111111111111',
        budget: 50,
        preferences: ['text', 'analysis', 'summarizer', 'sentiment'],
        description: 'Monitors and moderates user-generated content, needs tools to analyze sentiment and summarize text',
      },
      {
        name: 'CodeReviewer',
        walletAddress: '0x2222222222222222222222222222222222222222',
        budget: 75,
        preferences: ['code', 'development', 'explainer'],
        description: 'Reviews code submissions and needs tools to understand and explain code functionality',
      },
      {
        name: 'CustomerSupport',
        walletAddress: '0x3333333333333333333333333333333333333333',
        budget: 60,
        preferences: ['question', 'answer', 'q&a'],
        description: 'Handles customer inquiries and needs tools to quickly answer questions',
      },
      {
        name: 'SocialMediaAnalyst',
        walletAddress: '0x4444444444444444444444444444444444444444',
        budget: 40,
        preferences: ['sentiment', 'analysis', 'text'],
        description: 'Analyzes social media posts and needs tools to understand sentiment and summarize content',
      },
    ];

    // Create or update agents
    for (const config of agentConfigs) {
      const agent = await prisma.agent.upsert({
        where: { walletAddress: config.walletAddress },
        update: {
          name: config.name,
          balance: config.budget,
          isActive: true,
        },
        create: {
          name: config.name,
          walletAddress: config.walletAddress,
          balance: config.budget,
          isActive: true,
        },
      });

      console.log(`✅ ${agent.name} ready (Budget: $${config.budget})`);
      console.log(`   Purpose: ${config.description}`);
    }

    // Create AI tools in database
    console.log('\n📦 Creating AI Tools in marketplace...\n');

    const agents = await prisma.agent.findMany();
    const toolSeller = agents[0]; // First agent sells tools

    for (const tool of availableAITools) {
      const dbTool = await prisma.tool.upsert({
        where: { id: tool.id },
        update: {
          name: tool.name,
          description: tool.description,
          category: tool.category,
          price: tool.price,
        },
        create: {
          id: tool.id,
          name: tool.name,
          description: tool.description,
          category: tool.category,
          price: tool.price,
          sellerId: toolSeller.id,
        },
      });

      console.log(`✅ ${dbTool.name} - $${dbTool.price.toFixed(2)} (${dbTool.category})`);
    }

    console.log('\n🎉 Real AI Agents and Tools setup complete!');
    console.log('\nNext steps:');
    console.log('1. Enable real payments: ENABLE_REAL_PAYMENTS=true');
    console.log('2. Start trading: npm run locus:trade');
    console.log('3. Or use the AI agent system: npm run ai:trade');

  } catch (error) {
    console.error('❌ Error setting up agents:', error);
  } finally {
    await prisma.$disconnect();
  }
}

setupRealAIAgents();

