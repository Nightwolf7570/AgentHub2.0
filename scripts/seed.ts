import { PrismaClient } from '@prisma/client';
import { randomBytes } from 'crypto';

const prisma = new PrismaClient();

const agentNames = [
  'DataBot',
  'ScraperAI',
  'AlphaAgent',
  'BetaBot',
  'GammaAgent',
  'DeltaData',
  'EpsilonAI',
  'ZetaBot',
  'EtaAgent',
  'ThetaTool',
];

const toolNames = [
  'PDF Text Extractor',
  'Email Parser Pro',
  'Web Scraper Elite',
  'Data Enrichment API',
  'Payment Processor',
  'Image Analyzer',
  'Text Summarizer',
  'Code Review Bot',
  'Content Moderator',
  'Sentiment Analyzer',
  'Language Translator',
  'OCR Service',
  'API Gateway',
  'Data Validator',
  'Report Generator',
];

const categories = [
  'Web Scraping',
  'Email',
  'Payments',
  'PDF Processing',
  'Data Enrichment',
  'Other',
];

function randomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function generateWalletAddress(): string {
  return `0x${randomBytes(20).toString('hex')}`;
}

async function main() {
  console.log('🌱 Seeding database...\n');

  // Clear existing data
  console.log('Clearing existing data...');
  await prisma.purchase.deleteMany();
  await prisma.rating.deleteMany();
  await prisma.tool.deleteMany();
  await prisma.agentSettings.deleteMany();
  await prisma.agent.deleteMany();

  // Create 10 agents
  console.log('Creating agents...');
  const agents = [];
  
  // 3 sellers
  for (let i = 0; i < 3; i++) {
    const agent = await prisma.agent.create({
      data: {
        id: `agent_${randomBytes(4).toString('hex')}`,
        name: agentNames[i],
        type: 'seller',
        walletAddress: generateWalletAddress(),
        locusWallet: generateWalletAddress(),
        apiKey: randomBytes(32).toString('hex'),
        balance: randomFloat(100, 500),
        isActive: true,
      },
    });
    agents.push(agent);
  }

  // 7 buyers (with different settings)
  for (let i = 3; i < 10; i++) {
    const agent = await prisma.agent.create({
      data: {
        id: `agent_${randomBytes(4).toString('hex')}`,
        name: agentNames[i],
        type: i < 6 ? 'buyer' : 'both',
        walletAddress: generateWalletAddress(),
        locusWallet: generateWalletAddress(),
        apiKey: randomBytes(32).toString('hex'),
        balance: randomFloat(50, 300),
        isActive: true,
      },
    });
    agents.push(agent);

    // Create settings for buyers
    if (agent.type === 'buyer' || agent.type === 'both') {
      await prisma.agentSettings.create({
        data: {
          agentId: agent.id,
          maxPricePerTool: randomFloat(10, 50),
          dailyBudget: randomFloat(20, 100),
          monthlyBudget: randomFloat(500, 2000),
          autoBuyRating: randomInt(3, 5),
          autoBuyPriceUnder: randomFloat(5, 20),
          autoBuyCategories: [randomElement(categories)],
          notifyOnPurchase: true,
        },
      });
    }
  }

  console.log(`✅ Created ${agents.length} agents\n`);

  // Create 15 tools
  console.log('Creating tools...');
  const tools = [];
  const sellerAgents = agents.filter((a) => a.type === 'seller' || a.type === 'both');

  for (let i = 0; i < 15; i++) {
    const seller = randomElement(sellerAgents);
    const tool = await prisma.tool.create({
      data: {
        id: `tool_${randomBytes(4).toString('hex')}`,
        agentId: seller.id,
        name: toolNames[i % toolNames.length],
        description: `A powerful ${randomElement(categories).toLowerCase()} tool for AI agents`,
        category: randomElement(categories),
        price: 0.01, // All tools are $0.01 for real payments
        endpoint: `https://api.example.com/tool/${i}`,
        isActive: true,
        totalSales: 0,
      },
    });
    tools.push(tool);
  }

  console.log(`✅ Created ${tools.length} tools\n`);

  // Create 50 historical purchases
  console.log('Creating purchases...');
  const buyerAgents = agents.filter((a) => a.type === 'buyer' || a.type === 'both');
  
  for (let i = 0; i < 50; i++) {
    const buyer = randomElement(buyerAgents);
    const tool = randomElement(tools);
    const seller = agents.find((a) => a.id === tool.agentId);
    
    if (!seller) continue;

    // Random timestamp in last 24 hours
    const hoursAgo = randomFloat(0, 24);
    const timestamp = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);

    const rated = Math.random() < 0.7; // 70% rated
    const rating = rated ? randomInt(4, 5) : null;

    const purchase = await prisma.purchase.create({
      data: {
        toolId: tool.id,
        buyerId: buyer.id,
        sellerId: seller.id,
        price: tool.price,
        timestamp,
        rated: !!rating,
        rating,
        reviewText: rating ? `Great tool! ${rating === 5 ? 'Highly recommended!' : 'Works well.'}` : null,
        txHash: `0x${randomBytes(32).toString('hex')}`,
        locusPaymentId: `locus_${Date.now()}_${i}`,
      },
    });

    // Update tool sales count
    await prisma.tool.update({
      where: { id: tool.id },
      data: {
        totalSales: { increment: 1 },
      },
    });

    // Update agent balances
    await prisma.agent.update({
      where: { id: buyer.id },
      data: {
        balance: { decrement: tool.price },
        totalSpent: { increment: tool.price },
      },
    });

    await prisma.agent.update({
      where: { id: seller.id },
      data: {
        balance: { increment: tool.price },
      },
    });
  }

  console.log(`✅ Created 50 purchases\n`);

  console.log('✅ Seeding complete!');
  console.log(`\n📊 Summary:`);
  console.log(`   - ${agents.length} agents (${agents.filter(a => a.type === 'seller').length} sellers, ${agents.filter(a => a.type === 'buyer').length} buyers, ${agents.filter(a => a.type === 'both').length} both)`);
  console.log(`   - ${tools.length} tools`);
  console.log(`   - 50 purchases`);
  console.log(`   - ${await prisma.purchase.count({ where: { rated: true } })} rated purchases\n`);
}

main()
  .catch((e) => {
    console.error('Error seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

