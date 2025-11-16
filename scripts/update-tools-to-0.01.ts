// Script to update all tools to $0.01 price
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

async function updateToolsTo0_01() {
  console.log('🔄 Updating all tools to $0.01 price...\n');

  try {
    // Get all tools
    const tools = await prisma.tool.findMany();
    console.log(`📦 Found ${tools.length} tools to update\n`);

    if (tools.length === 0) {
      console.log('✅ No tools to update');
      await prisma.$disconnect();
      return;
    }

    // Update all tools to $0.01
    const updateResult = await prisma.tool.updateMany({
      data: {
        price: 0.01,
      },
    });

    console.log(`✅ Updated ${updateResult.count} tools to $0.01\n`);

    // Show updated tools
    const updatedTools = await prisma.tool.findMany({
      select: {
        id: true,
        name: true,
        price: true,
        category: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    console.log('📋 Updated tools:');
    updatedTools.forEach(tool => {
      console.log(`   • ${tool.name} (${tool.category}): $${tool.price.toFixed(2)}`);
    });

    console.log('\n✅ All tools updated to $0.01!');
    console.log('💰 Real payments will now charge $0.01 per purchase');
  } catch (error) {
    console.error('❌ Error updating tools:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateToolsTo0_01();

