import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get('wallet');

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'Wallet address is required' },
        { status: 400 }
      );
    }

    // Fetch agents for this wallet
    const agents = await prisma.agent.findMany({
      where: { walletAddress },
      include: {
        purchases: true,
        sales: true,
        tools: true,
      },
    });

    // Calculate stats for each agent
    const agentsWithStats = agents.map((agent) => {
      const totalSpent = agent.purchases.reduce((sum, p) => sum + p.price, 0);
      const totalEarned = agent.sales.reduce((sum, s) => sum + s.price, 0);
      const toolsOwned = agent.purchases.length;
      const toolsListed = agent.tools.length;

      return {
        id: agent.id,
        name: agent.name,
        type: agent.type,
        balance: agent.balance,
        totalSpent,
        totalEarned,
        toolsOwned,
        toolsListed,
        createdAt: agent.createdAt,
        apiKey: agent.apiKey, // Include API key for viewing
        locusWallet: agent.locusWallet,
      };
    });

    return NextResponse.json({
      success: true,
      agents: agentsWithStats,
    });
  } catch (error) {
    console.error('Error fetching agents:', error);
    return NextResponse.json(
      { error: 'Failed to fetch agents' },
      { status: 500 }
    );
  }
}

