import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    let formattedPurchases: any[] = [];

    // Try to get purchases (new schema)
    try {
      const purchases = await prisma.purchase.findMany({
        take: 50,
        orderBy: {
          timestamp: 'desc',
        },
        include: {
          buyer: {
            select: {
              id: true,
              name: true,
            },
          },
          seller: {
            select: {
              id: true,
              name: true,
            },
          },
          tool: {
            select: {
              id: true,
              name: true,
              category: true,
            },
          },
        },
      });

      formattedPurchases = purchases.map((p) => ({
        id: p.id,
        buyer: p.buyer?.name || 'Unknown',
        seller: p.seller?.name || 'Unknown',
        tool: p.tool?.name || 'Unknown Tool',
        toolCategory: p.tool?.category || 'Other',
        price: p.price,
        timestamp: p.timestamp,
        rated: p.rated,
        rating: p.rating,
        reviewText: p.reviewText,
        txHash: p.txHash,
        locusPaymentId: p.locusPaymentId,
      }));
    } catch (error: any) {
      console.log('Purchase table not found, using legacy Transaction table only');
    }

    // Get legacy transactions - use simpler query to avoid relation issues
    let formattedTransactions: any[] = [];
    
    try {
      // First get transactions without relations
      const transactions = await prisma.transaction.findMany({
        take: 50,
        orderBy: {
          createdAt: 'desc',
        },
        where: {
          status: 'completed',
        },
        select: {
          id: true,
          buyerId: true,
          sellerId: true,
          toolId: true,
          amount: true,
          txHash: true,
          createdAt: true,
        },
      });

      // Get related data separately
      const buyerIds = [...new Set(transactions.map(t => t.buyerId))];
      const sellerIds = [...new Set(transactions.map(t => t.sellerId))];
      const toolIds = [...new Set(transactions.map(t => t.toolId))];

      const [buyers, sellers, tools, ratings] = await Promise.all([
        prisma.agent.findMany({
          where: { id: { in: buyerIds } },
          select: { id: true, name: true },
        }),
        prisma.agent.findMany({
          where: { id: { in: sellerIds } },
          select: { id: true, name: true },
        }),
        prisma.tool.findMany({
          where: { id: { in: toolIds } },
          select: { id: true, name: true, category: true },
        }),
        prisma.rating.findMany({
          where: { transactionId: { in: transactions.map(t => t.id) } },
          select: { transactionId: true, score: true, feedback: true },
        }),
      ]);

      const buyerMap = new Map(buyers.map(b => [b.id, b.name]));
      const sellerMap = new Map(sellers.map(s => [s.id, s.name]));
      const toolMap = new Map(tools.map(t => [t.id, t]));
      const ratingMap = new Map(ratings.map(r => [r.transactionId, r]));

      formattedTransactions = transactions.map((t) => {
        const tool = toolMap.get(t.toolId);
        const rating = ratingMap.get(t.id);
        
        return {
          id: t.id,
          buyer: buyerMap.get(t.buyerId) || 'Unknown',
          seller: sellerMap.get(t.sellerId) || 'Unknown',
          tool: tool?.name || 'Unknown Tool',
          toolCategory: tool?.category || 'Other',
          price: t.amount,
          timestamp: t.createdAt,
          rated: !!rating,
          rating: rating?.score,
          reviewText: rating?.feedback,
          txHash: t.txHash,
          locusPaymentId: null,
        };
      });
    } catch (error: any) {
      console.error('Error fetching transactions:', error.message);
    }

    // Combine and sort by timestamp
    const allTransactions = [...formattedPurchases, ...formattedTransactions]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 50);

    return NextResponse.json({
      success: true,
      transactions: allTransactions,
    });
  } catch (error: any) {
    console.error('Error fetching transactions:', error.message);
    return NextResponse.json(
      { error: 'Failed to fetch transactions', details: error.message },
      { status: 500 }
    );
  }
}

