import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { locusMCP } from '@/lib/locus-mcp';

// Optional wallet functions (only used if viem is installed)
let getUSDCBalance: ((address: string) => Promise<number>) | null = null;
let getETHBalance: ((address: string) => Promise<number>) | null = null;

try {
  const wallet = require('@/lib/wallet');
  getUSDCBalance = wallet.getUSDCBalance;
  getETHBalance = wallet.getETHBalance;
} catch (error) {
  // viem not installed, wallet functions unavailable
  console.log('Wallet functions unavailable (viem not installed)');
}

export async function GET() {
  try {
    const agents = await prisma.agent.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        walletAddress: true,
        balance: true,
        ethBalance: true,
        totalSpent: true,
        reputation: true,
        isActive: true,
        lastTradeAt: true,
      },
    });

    // Try to get REAL balance from Locus MCP first
    let locusBalance: number | null = null;
    if (locusMCP.isConfigured()) {
      try {
        const balanceInfo = await locusMCP.getBalance();
        locusBalance = balanceInfo.balance;
      } catch (error) {
        console.error('Error fetching Locus balance:', error);
      }
    }

    // Fetch live blockchain balances for agents with wallet addresses
    const agentsWithBalances = await Promise.all(
      agents.map(async (agent) => {
        let liveUsdcBalance = agent.balance;
        let liveEthBalance = agent.ethBalance;

        // If we have a Locus balance and this is the main account, use it
        if (locusBalance !== null && agent.walletAddress) {
          // For now, use Locus balance if available
          liveUsdcBalance = locusBalance;
        } else if (process.env.NEXT_PUBLIC_BASE_RPC_URL && agent.walletAddress && getUSDCBalance && getETHBalance) {
          // Fallback to direct blockchain query (if wallet functions available)
          try {
            liveUsdcBalance = await getUSDCBalance(agent.walletAddress);
            liveEthBalance = await getETHBalance(agent.walletAddress);

            // Update database with live balances
            await prisma.agent.update({
              where: { id: agent.id },
              data: {
                balance: liveUsdcBalance,
                ethBalance: liveEthBalance,
              },
            });
          } catch (error) {
            console.error(`Error fetching balance for ${agent.name}:`, error);
          }
        }

        return {
          ...agent,
          balance: liveUsdcBalance,
          ethBalance: liveEthBalance,
        };
      })
    );

    return NextResponse.json({ agents: agentsWithBalances });
  } catch (error) {
    console.error('Error fetching agent balances:', error);
    return NextResponse.json({ agents: [] });
  }
}

