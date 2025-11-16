import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // Get real transactions from database
    const transactions = await prisma.transaction.findMany({
      include: {
        buyer: true,
        seller: true,
        tool: true,
        rating: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 20,
    });

    return NextResponse.json({ transactions });
  } catch (error) {
    console.error('Transactions API error:', error);
    return NextResponse.json({ transactions: [] });
  }
}

export async function POST(request: Request) {
  // Check if transactions are paused
  const { isPaused } = await import('@/lib/pause-control');
  if (isPaused()) {
    return NextResponse.json(
      { error: 'Transactions are currently paused. Use the pause button or npm run pause:off to resume.' },
      { status: 503 }
    );
  }

  const body = await request.json();
  
  // Check if real payments are enabled
  const realPaymentsEnabled = process.env.ENABLE_REAL_PAYMENTS === 'true';
  
  if (!realPaymentsEnabled) {
    // DEMO MODE - Create fake transaction
    const newTransaction = {
      id: `tx-${Date.now()}`,
      ...body,
      txHash: `demo-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    return NextResponse.json({ transaction: newTransaction });
  }

  // REAL MODE - This endpoint should not be used for creating transactions
  // Use /api/payments instead for real payments
  return NextResponse.json(
    { error: 'For real payments, use /api/payments endpoint instead. This endpoint is for demo mode only.' },
    { status: 400 }
  );
}

