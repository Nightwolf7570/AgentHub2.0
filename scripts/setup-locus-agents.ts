import { PrismaClient } from '@prisma/client';
import { LocusAPI } from '../src/lib/locus';
import * as readline from 'readline';

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query: string): Promise<string> {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setupLocusAgents() {
  console.log('🚀 Setting up AI Agents with Individual Locus API Keys...\n');
  console.log('Each agent in Locus has their own API key.\n');
  console.log('We need to collect those keys from your Locus dashboard.\n');

  const agents = await prisma.agent.findMany();

  if (agents.length === 0) {
    console.log('❌ No agents found. Run db:seed first!');
    rl.close();
    return;
  }

  console.log(`Found ${agents.length} agents.\n`);
  console.log('═'.repeat(60));
  console.log('SETUP INSTRUCTIONS:');
  console.log('═'.repeat(60));
  console.log('1. Go to Locus dashboard: https://paywithlocus.com');
  console.log('2. For each agent below, find or create them in Locus');
  console.log('3. Get their individual API key');
  console.log('4. Enter it when prompted\n');
  console.log('═'.repeat(60));
  console.log('\n💡 TIP: You can also add keys to .env manually:\n');
  agents.forEach(agent => {
    const envVarName = `LOCUS_AGENT_${agent.id.toUpperCase().replace(/-/g, '_')}_KEY`;
    console.log(`   ${envVarName}="agent_key_here"`);
  });
  console.log('\nIf keys are in .env, we can skip manual entry.\n');
  console.log('─'.repeat(60));

  let skipManual = false;
  const answer = await question('\nDo you want to enter keys manually now? (y/n): ');
  if (answer.toLowerCase() !== 'y') {
    skipManual = true;
    console.log('\n📋 Checking .env for agent keys...\n');
  }

  for (const agent of agents) {
    console.log(`\n📝 Agent: ${agent.name}`);
    console.log(`   ID: ${agent.id}`);
    console.log(`   Wallet: ${agent.walletAddress}`);

    // Check if already in database
    if (agent.locusApiKey) {
      const update = await question(`   ⚠️  Already has API key. Update it? (y/n): `);
      if (update.toLowerCase() !== 'y') {
        console.log(`   ✓ Keeping existing key\n`);
        continue;
      }
    }

    // Check .env first
    const envKeyName = `LOCUS_AGENT_${agent.id.toUpperCase().replace(/-/g, '_')}_KEY`;
    const envKey = process.env[envKeyName];

    let apiKey = agent.locusApiKey || envKey;

    if (!apiKey && !skipManual) {
      console.log(`\n   Steps in Locus dashboard:`);
      console.log(`   1. Find or create agent: ${agent.name}`);
      console.log(`   2. Go to their API settings`);
      console.log(`   3. Copy their API key\n`);
      
      apiKey = await question(`   Paste API key for ${agent.name} (or press Enter to skip): `);
      apiKey = apiKey.trim();
    } else if (envKey) {
      console.log(`   ✓ Found key in .env: ${envKeyName}`);
      apiKey = envKey;
    } else if (!apiKey) {
      console.log(`   ⏭️  Skipping (no key provided)`);
      continue;
    }

    if (apiKey) {
      // Store in database
      await prisma.agent.update({
        where: { id: agent.id },
        data: {
          locusApiKey: apiKey,
          isActive: true,
        },
      });

      console.log(`   ✅ API key saved!\n`);

      // Test the key
      try {
        const locusAPI = LocusAPI.forAgent(apiKey);
        console.log(`   🔍 Testing API key...`);
        
        // Try to get balance or verify agent exists
        const balance = await locusAPI.getBalance(agent.id);
        console.log(`   ✅ Key works! Balance: $${balance.balance.toFixed(2)} USDC\n`);
      } catch (error: any) {
        console.log(`   ⚠️  Key saved but test failed: ${error.message}`);
        console.log(`   (This is okay - agent might not be fully set up in Locus yet)\n`);
      }
    }
  }

  console.log('\n✨ Setup complete!\n');
  console.log('📊 Summary:');
  console.log('═'.repeat(60));

  const updatedAgents = await prisma.agent.findMany();
  for (const agent of updatedAgents) {
    const hasKey = agent.locusApiKey || LocusAPI.getAgentKeyFromEnv(agent.id);
    console.log(`${agent.name}: ${hasKey ? '✅ Has API key' : '❌ No API key'}`);
  }

  console.log('\n═'.repeat(60));
  console.log('🎉 Ready to trade!');
  console.log('\nNext step: npm run locus:trade\n');

  rl.close();
}

setupLocusAgents()
  .catch(console.error)
  .finally(() => {
    prisma.$disconnect();
    rl.close();
  });
