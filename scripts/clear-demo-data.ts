import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function clearDemoData() {
  console.log('🧹 Clearing demo data...\n');

  try {
    // Find fake transactions (those with short/random tx hashes)
    const allTransactions = await prisma.transaction.findMany({
      select: { id: true, txHash: true },
    });

    // Real transaction hashes are either:
    // - Long hex strings (64 chars after 0x)
    // - Locus transaction IDs (UUID format)
    // Fake ones are short random strings
    const fakeTransactions = allTransactions.filter(tx => {
      const hash = tx.txHash;
      // Check if it's a fake hash (short or doesn't match real patterns)
      if (!hash) return true;
      if (hash.startsWith('locus-')) return false; // Real Locus ID
      if (hash.startsWith('0x') && hash.length === 66) return false; // Real blockchain hash
      if (hash.match(/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i)) return false; // Real UUID
      return true; // Likely fake
    });

    console.log(`Found ${fakeTransactions.length} fake transactions out of ${allTransactions.length} total`);

    if (fakeTransactions.length === 0) {
      console.log('✅ No fake transactions found!');
      await prisma.$disconnect();
      return;
    }

    // Delete fake transactions and their ratings
    const fakeIds = fakeTransactions.map(t => t.id);
    
    console.log(`\nDeleting ${fakeIds.length} fake transactions...`);
    
    // Delete ratings first (foreign key constraint)
    const deletedRatings = await prisma.rating.deleteMany({
      where: {
        transactionId: { in: fakeIds },
      },
    });
    console.log(`  Deleted ${deletedRatings.count} ratings`);

    // Delete transactions
    const deletedTransactions = await prisma.transaction.deleteMany({
      where: {
        id: { in: fakeIds },
      },
    });
    console.log(`  Deleted ${deletedTransactions.count} transactions`);

    console.log('\n✅ Demo data cleared!');
    console.log('\nYour database now only contains real transactions.');
    console.log('Start making real payments to see new transactions appear!');

  } catch (error) {
    console.error('❌ Error clearing demo data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

clearDemoData();

