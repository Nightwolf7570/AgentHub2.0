import { PrismaClient } from '@prisma/client';
import { generateWallet, encryptPrivateKey } from '../src/lib/wallet';

const prisma = new PrismaClient();

async function setupAgents() {
  console.log('🤖 Setting up AI Agents with Real Wallets...\n');

  const agents = await prisma.agent.findMany();

  if (agents.length === 0) {
    console.log('❌ No agents found. Run db:seed first!');
    return;
  }

  console.log(`Found ${agents.length} agents. Generating wallets...\n`);

  for (const agent of agents) {
    if (agent.privateKey) {
      console.log(`✓ ${agent.name} already has a wallet: ${agent.walletAddress}`);
      continue;
    }

    // Generate new wallet
    const wallet = generateWallet();
    const encryptedKey = encryptPrivateKey(wallet.privateKey);

    // Update agent with wallet info
    await prisma.agent.update({
      where: { id: agent.id },
      data: {
        walletAddress: wallet.address,
        privateKey: encryptedKey,
        balance: 0,
        ethBalance: 0,
        isActive: false, // Will be activated after funding
      },
    });

    console.log(`✅ ${agent.name}`);
    console.log(`   Address: ${wallet.address}`);
    console.log(`   Status: Wallet created (needs funding)\n`);
  }

  console.log('\n📋 NEXT STEPS:');
  console.log('════════════════════════════════════════════════════════════\n');
  console.log('1. Fund each wallet with:');
  console.log('   • $10 USDC (for trading)');
  console.log('   • ~$0.50 ETH (for gas fees)\n');
  console.log('2. Update .env with your RPC URL:');
  console.log('   NEXT_PUBLIC_BASE_RPC_URL="your_rpc_url"\n');
  console.log('3. Run funding script (if you have a master wallet):');
  console.log('   npm run agents:fund\n');
  console.log('4. Start autonomous trading:');
  console.log('   npm run agents:trade\n');
  console.log('════════════════════════════════════════════════════════════\n');
}

setupAgents()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

