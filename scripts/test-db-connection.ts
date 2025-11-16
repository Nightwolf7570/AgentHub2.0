import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: ['error', 'warn'],
});

async function testConnection() {
  try {
    console.log('Testing database connection...');
    
    // Simple count query
    const count = await prisma.transaction.count();
    console.log(`✅ Database connected! Transaction count: ${count}`);
    
    // Test aggregate
    const start = Date.now();
    const result = await prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { status: 'completed' },
    });
    const duration = Date.now() - start;
    console.log(`✅ Aggregate query took ${duration}ms`);
    console.log(`Total volume: $${result._sum.amount || 0}`);
    
  } catch (error) {
    console.error('❌ Database connection failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();

