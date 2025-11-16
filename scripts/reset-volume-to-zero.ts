// Script to reset all transaction amounts to $0 to start fresh
import { readFileSync } from 'fs';
import { join } from 'path';
import { PrismaClient } from '@prisma/client';

// Load .env file
try {
  const envFile = readFileSync(join(process.cwd(), '.env'), 'utf-8');
  envFile.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const match = trimmed.match(/^([^=]+)=(.*)$/);
      if (match) {
        const value = match[2].replace(/^["']|["']$/g, '').trim();
        process.env[match[1].trim()] = value;
      }
    }
  });
} catch (e) {
  console.log('⚠️  Could not load .env file:', e);
}

const prisma = new PrismaClient();

async function resetVolumeToZero() {
  console.log('🔄 Resetting all transaction amounts to $0...\n');

  try {
    // Reset Transaction table amounts
    const transactionResult = await prisma.transaction.updateMany({
      data: {
        amount: 0,
      },
    });
    console.log(`✅ Reset ${transactionResult.count} Transaction records to $0`);

    // Reset Purchase table amounts
    try {
      const purchaseResult = await prisma.purchase.updateMany({
        data: {
          price: 0,
        },
      });
      console.log(`✅ Reset ${purchaseResult.count} Purchase records to $0`);
    } catch (error: any) {
      console.log('⚠️  Purchase table not found or error:', error.message);
    }

    // Verify the reset
    const totalVolume = await prisma.transaction.aggregate({
      _sum: { amount: true },
    });

    console.log(`\n✅ Volume reset complete!`);
    console.log(`   Total volume now: $${(totalVolume._sum.amount || 0).toFixed(2)}`);
    console.log(`\n💰 New transactions will add to this total in real-time`);
  } catch (error) {
    console.error('❌ Error resetting volume:', error);
  } finally {
    await prisma.$disconnect();
  }
}

resetVolumeToZero();

