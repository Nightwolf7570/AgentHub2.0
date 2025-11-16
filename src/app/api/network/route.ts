import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // Get all active agents (even without transactions)
    let agents: any[] = [];
    try {
      agents = await prisma.agent.findMany({
        where: {
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          type: true,
          balance: true,
          totalSpent: true,
        },
      });
    } catch (error: any) {
      console.error('Error fetching agents:', error.message);
      // Try without isActive filter
      try {
        agents = await prisma.agent.findMany({
          select: {
            id: true,
            name: true,
            type: true,
            balance: true,
            totalSpent: true,
          },
        });
      } catch (e: any) {
        console.error('Error fetching agents (fallback):', e.message);
      }
    }

    // Get all active tools (even without purchases)
    let tools: any[] = [];
    try {
      tools = await prisma.tool.findMany({
        where: {
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          price: true,
          totalSales: true,
        },
      });
    } catch (error: any) {
      console.error('Error fetching tools:', error.message);
      // Try without isActive filter
      try {
        tools = await prisma.tool.findMany({
          select: {
            id: true,
            name: true,
            price: true,
            totalSales: true,
          },
        });
      } catch (e: any) {
        console.error('Error fetching tools (fallback):', e.message);
      }
    }

    // Get transactions for edges
    let transactions: any[] = [];
    try {
      const txData = await prisma.transaction.findMany({
        include: {
          buyer: true,
          seller: true,
          tool: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 100,
      });
      transactions = txData.map(tx => ({
        id: tx.id,
        buyerId: tx.buyerId,
        sellerId: tx.sellerId,
        toolId: tx.toolId,
        amount: tx.amount,
        buyer: tx.buyer ? { name: tx.buyer.name } : null,
        seller: tx.seller ? { name: tx.seller.name } : null,
        tool: tx.tool ? { name: tx.tool.name } : null,
      }));
    } catch (error: any) {
      console.error('Error fetching transactions:', error.message);
    }

    // Also get Purchase records (new schema)
    let purchases: any[] = [];
    try {
      const purchaseData = await prisma.purchase.findMany({
        include: {
          buyer: true,
          seller: true,
          tool: true,
        },
        orderBy: {
          timestamp: 'desc',
        },
        take: 100,
      });
      purchases = purchaseData.map(p => ({
        id: p.id,
        buyerId: p.buyerId,
        sellerId: p.sellerId,
        toolId: p.toolId,
        amount: p.price,
        buyer: p.buyer ? { name: p.buyer.name } : null,
        seller: p.seller ? { name: p.seller.name } : null,
        tool: p.tool ? { name: p.tool.name } : null,
      }));
    } catch (error: any) {
      // Purchase table might not exist yet
      console.log('Purchase table not found, using Transaction table only');
    }

    return NextResponse.json({
      success: true,
      agents: agents || [],
      tools: tools || [],
      transactions: transactions || [],
      purchases: purchases || [],
    });
  } catch (error) {
    console.error('Network API error:', error);
    return NextResponse.json({
      success: false,
      agents: [],
      tools: [],
      transactions: [],
      purchases: [],
    });
  }
}

