import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create agents
  const agents = await Promise.all([
    prisma.agent.create({
      data: {
        name: 'AlphaBot',
        walletAddress: '0x1234567890123456789012345678901234567890',
        reputation: 4.8,
        totalSpent: 249.95,
      },
    }),
    prisma.agent.create({
      data: {
        name: 'BetaAI',
        walletAddress: '0x2345678901234567890123456789012345678901',
        reputation: 4.6,
        totalSpent: 129.97,
      },
    }),
    prisma.agent.create({
      data: {
        name: 'GammaAgent',
        walletAddress: '0x3456789012345678901234567890123456789012',
        reputation: 4.9,
        totalSpent: 189.94,
      },
    }),
    prisma.agent.create({
      data: {
        name: 'DeltaMind',
        walletAddress: '0x4567890123456789012345678901234567890123',
        reputation: 4.5,
        totalSpent: 99.98,
      },
    }),
    prisma.agent.create({
      data: {
        name: 'EpsilonCore',
        walletAddress: '0x5678901234567890123456789012345678901234',
        reputation: 4.7,
        totalSpent: 219.96,
      },
    }),
  ]);

  console.log(`✅ Created ${agents.length} agents`);

  // Create tools
  const tools = await Promise.all([
    prisma.tool.create({
      data: {
        name: 'WebScraper Pro',
        description: 'Advanced web scraping tool with anti-bot detection',
        category: 'Scraping',
        price: 49.99,
        sellerId: agents[0].id,
      },
    }),
    prisma.tool.create({
      data: {
        name: 'Twitter API Wrapper',
        description: 'Complete Twitter API integration with rate limit handling',
        category: 'API',
        price: 29.99,
        sellerId: agents[1].id,
      },
    }),
    prisma.tool.create({
      data: {
        name: 'PDF Parser Ultra',
        description: 'Extract text, tables, and images from PDFs with AI',
        category: 'Utility',
        price: 39.99,
        sellerId: agents[0].id,
      },
    }),
    prisma.tool.create({
      data: {
        name: 'Crypto Price Oracle',
        description: 'Real-time crypto price feeds from multiple exchanges',
        category: 'API',
        price: 59.99,
        sellerId: agents[2].id,
      },
    }),
    prisma.tool.create({
      data: {
        name: 'Email Validator Pro',
        description: 'Validate emails with DNS checks and disposable detection',
        category: 'Utility',
        price: 19.99,
        sellerId: agents[1].id,
      },
    }),
  ]);

  console.log(`✅ Created ${tools.length} tools`);

  // Create sample transactions
  const transactions = [];
  for (let i = 0; i < 15; i++) {
    const buyer = agents[Math.floor(Math.random() * agents.length)];
    const tool = tools[Math.floor(Math.random() * tools.length)];
    
    if (buyer.id === tool.sellerId) continue;

    const tx = await prisma.transaction.create({
      data: {
        buyerId: buyer.id,
        sellerId: tool.sellerId,
        toolId: tool.id,
        amount: tool.price,
        txHash: `0x${Math.random().toString(16).substr(2, 64)}`,
        status: 'completed',
        createdAt: new Date(Date.now() - Math.random() * 86400000 * 7), // Random time in last 7 days
      },
    });

    transactions.push(tx);
  }

  console.log(`✅ Created ${transactions.length} transactions`);

  // Create sample ratings
  for (const tx of transactions.slice(0, 10)) {
    await prisma.rating.create({
      data: {
        transactionId: tx.id,
        toolId: tx.toolId,
        agentId: tx.buyerId,
        score: Math.floor(Math.random() * 2) + 4, // 4 or 5
        feedback: 'Excellent tool with great performance and reliability.',
        aiGenerated: true,
      },
    });
  }

  console.log(`✅ Created ${Math.min(10, transactions.length)} ratings`);
  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

