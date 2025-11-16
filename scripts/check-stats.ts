import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkStats() {
  try {
    const [completedCount, totalVolume, agentCount, avgRating] = await Promise.all([
      prisma.transaction.count({ where: { status: 'completed' } }),
      prisma.transaction.aggregate({
        _sum: { amount: true },
        where: { status: 'completed' },
      }),
      prisma.agent.count({ where: { isActive: true } }),
      prisma.rating.aggregate({ _avg: { score: true } }),
    ]);

    console.log('📊 Database Stats:');
    console.log(`Completed Transactions: ${completedCount}`);
    console.log(`Total Volume: $${totalVolume._sum.amount || 0}`);
    console.log(`Active Agents: ${agentCount}`);
    console.log(`Average Rating: ${avgRating._avg.score || 0}`);

    // Check all transactions
    const allTx = await prisma.transaction.count();
    const allStatuses = await prisma.transaction.groupBy({
      by: ['status'],
      _count: true,
    });

    console.log(`\nAll Transactions: ${allTx}`);
    console.log('By Status:');
    allStatuses.forEach(s => {
      console.log(`  ${s.status}: ${s._count}`);
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkStats();

