import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createRandomTransaction() {
  try {
    // Get all agents and tools
    const agents = await prisma.agent.findMany();
    const tools = await prisma.tool.findMany();

    if (agents.length < 2 || tools.length === 0) {
      console.log('Not enough agents or tools');
      return;
    }

    // Pick random buyer and tool
    const buyer = agents[Math.floor(Math.random() * agents.length)];
    const tool = tools[Math.floor(Math.random() * tools.length)];
    
    // Make sure buyer isn't the tool seller
    if (buyer.id === tool.sellerId) {
      console.log('Buyer is same as seller, skipping...');
      return;
    }

    // Create transaction
    const transaction = await prisma.transaction.create({
      data: {
        buyerId: buyer.id,
        sellerId: tool.sellerId,
        toolId: tool.id,
        amount: tool.price,
        txHash: `0x${Math.random().toString(16).substring(2, 66)}`,
        status: 'completed',
      },
      include: {
        buyer: true,
        seller: true,
        tool: true,
      },
    });

    console.log(`✅ Created transaction: ${transaction.buyer.name} → ${transaction.tool.name} ($${transaction.amount})`);

    // Optionally create a rating
    if (Math.random() > 0.5) {
      await prisma.rating.create({
        data: {
          transactionId: transaction.id,
          toolId: transaction.toolId,
          agentId: transaction.buyerId,
          score: Math.floor(Math.random() * 2) + 4, // 4 or 5
          feedback: 'Excellent tool with great performance!',
          aiGenerated: true,
        },
      });
      console.log('  ⭐ Added rating');
    }
  } catch (error) {
    console.error('Error creating transaction:', error);
  }
}

async function main() {
  console.log('🚀 Starting transaction generator...\n');
  
  // Create a transaction every 5 seconds
  setInterval(async () => {
    await createRandomTransaction();
  }, 5000);

  // Create one immediately
  await createRandomTransaction();
}

main()
  .catch(console.error);

