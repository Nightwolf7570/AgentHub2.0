import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // Try to get Purchase data (new schema), fallback to Transaction (legacy)
    let purchaseVolume = { _sum: { price: null as number | null } };
    let purchaseCount = 0;
    let purchaseRatings = { _avg: { rating: null as number | null } };
    let activeAgentsFromPurchases: { id: string }[] = [];

    try {
      [purchaseVolume, purchaseCount, purchaseRatings, activeAgentsFromPurchases] = await Promise.all([
        prisma.purchase.aggregate({
          _sum: { price: true },
        }),
        prisma.purchase.count(),
        prisma.purchase.aggregate({
          where: { rated: true },
          _avg: { rating: true },
        }),
        prisma.agent.findMany({
          where: {
            OR: [
              { purchases: { some: {} } },
              { sales: { some: {} } },
            ],
          },
          select: { id: true },
        }),
      ]);
    } catch (error: any) {
      // Purchase table doesn't exist yet, use legacy Transaction table only
      console.log('Purchase table not found, using legacy Transaction table');
    }

    // Always query Transaction table (legacy) - simplified to avoid relation issues
    let transactionVolume = { _sum: { amount: null as number | null } };
    let transactionCount = 0;
    let transactionRatings = { _avg: { score: null as number | null } };
    let activeAgentsFromTransactions: { id: string }[] = [];

    try {
      [transactionVolume, transactionCount, transactionRatings] = await Promise.all([
        prisma.transaction.aggregate({
          _sum: { amount: true },
          where: { status: 'completed' },
        }),
        prisma.transaction.count({
          where: { status: 'completed' },
        }),
        prisma.rating.aggregate({
          _avg: { score: true },
        }),
      ]);

      // Get active agents separately to avoid relation issues
      try {
        const transactions = await prisma.transaction.findMany({
          where: { status: 'completed' },
          select: { buyerId: true, sellerId: true },
          distinct: ['buyerId', 'sellerId'],
        });
        const agentIds = new Set<string>();
        transactions.forEach(tx => {
          if (tx.buyerId) agentIds.add(tx.buyerId);
          if (tx.sellerId) agentIds.add(tx.sellerId);
        });
        activeAgentsFromTransactions = Array.from(agentIds).map(id => ({ id }));
      } catch (error: any) {
        console.log('Error getting active agents from transactions:', error.message);
        // Fallback: count distinct agents from transactions
        const result = await prisma.$queryRaw<Array<{ count: bigint }>>`
          SELECT COUNT(DISTINCT agent_id) as count
          FROM (
            SELECT buyer_id as agent_id FROM "Transaction" WHERE status = 'completed'
            UNION
            SELECT seller_id as agent_id FROM "Transaction" WHERE status = 'completed'
          ) as agents
        `;
        const count = result[0]?.count ? Number(result[0].count) : 0;
        activeAgentsFromTransactions = Array.from({ length: count }, (_, i) => ({ id: `agent_${i}` }));
      }
    } catch (error: any) {
      console.error('Error querying transactions:', error.message);
    }

    // Calculate total volume from actual transactions
    const totalVolume = (purchaseVolume._sum.price || 0) + (transactionVolume._sum.amount || 0);
    
    const totalTransactions = purchaseCount + transactionCount;
    
    // Combine unique agent IDs
    const uniqueAgentIds = new Set([
      ...activeAgentsFromPurchases.map((a) => a.id),
      ...activeAgentsFromTransactions.map((a) => a.id),
    ]);
    const activeAgents = uniqueAgentIds.size;

    // Calculate average rating
    const purchaseAvg = purchaseRatings._avg.rating || 0;
    const transactionAvg = transactionRatings._avg.score || 0;
    const avgRating = purchaseAvg || transactionAvg || 0;

    console.log('Stats calculated:', {
      totalVolume,
      totalTransactions,
      activeAgents,
      avgRating,
      transactionVolume: transactionVolume._sum.amount,
      transactionCount,
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalVolume,
        totalTransactions,
        activeAgents,
        avgRating: Math.round(avgRating * 10) / 10,
      },
    });
  } catch (error) {
    console.error('Stats API error:', error);
    return NextResponse.json({
      success: true,
      stats: {
        totalVolume: 0,
        totalTransactions: 0,
        activeAgents: 0,
        avgRating: 0,
      },
    });
  }
}

