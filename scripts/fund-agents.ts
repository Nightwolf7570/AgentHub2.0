import { PrismaClient } from '@prisma/client';
import { transferUSDC, getUSDCBalance, getETHBalance } from '../src/lib/wallet';

const prisma = new PrismaClient();

async function fundAgents() {
  const masterPrivateKey = process.env.MASTER_WALLET_PRIVATE_KEY;

  if (!masterPrivateKey) {
    console.log('❌ MASTER_WALLET_PRIVATE_KEY not set in .env');
    console.log('   This should be a wallet with USDC and ETH to distribute to agents.');
    return;
  }

  console.log('💰 Funding AI Agents...\n');

  const agents = await prisma.agent.findMany({
    where: { privateKey: { not: null } },
  });

  const fundAmount = parseFloat(process.argv[3] || '10'); // Default $10

  console.log(`Target: $${fundAmount} USDC per agent\n`);

  for (const agent of agents) {
    console.log(`📤 Funding ${agent.name} (${agent.walletAddress})...`);

    try {
      // Transfer USDC
      const result = await transferUSDC(
        masterPrivateKey,
        agent.walletAddress,
        fundAmount
      );

      if (result.success) {
        console.log(`   ✅ Sent $${fundAmount} USDC`);
        console.log(`   TX: ${result.txHash}`);

        // Update agent balance
        await prisma.agent.update({
          where: { id: agent.id },
          data: {
            balance: fundAmount,
            isActive: true,
          },
        });

        // Wait a bit between transfers
        await new Promise(resolve => setTimeout(resolve, 2000));
      } else {
        console.log(`   ❌ Failed: ${result.error}`);
      }
    } catch (error) {
      console.error(`   ❌ Error:`, error);
    }

    console.log('');
  }

  console.log('\n🎉 Funding complete!');
  console.log('\nAgent Status:');
  console.log('═══════════════════════════════════════════════════════\n');

  const updatedAgents = await prisma.agent.findMany({
    where: { privateKey: { not: null } },
  });

  for (const agent of updatedAgents) {
    const usdcBalance = await getUSDCBalance(agent.walletAddress);
    const ethBalance = await getETHBalance(agent.walletAddress);
    
    console.log(`${agent.name}:`);
    console.log(`  USDC: $${usdcBalance.toFixed(2)}`);
    console.log(`  ETH:  ${ethBalance.toFixed(4)} ETH`);
    console.log(`  Status: ${agent.isActive ? '✅ Active' : '❌ Inactive'}\n`);
  }
}

fundAgents()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

