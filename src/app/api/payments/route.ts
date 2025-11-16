import { NextResponse } from 'next/server';
import { locusMCP } from '@/lib/locus-mcp';
import { prisma } from '@/lib/prisma';
import { isPaused } from '@/lib/pause-control';

export async function POST(request: Request) {
  try {
    // Check if transactions are paused
    if (isPaused()) {
      return NextResponse.json(
        { error: 'Transactions are currently paused. Use npm run pause:off to resume.' },
        { status: 503 }
      );
    }

    const { recipientAddress, amount, toolId, buyerId, sellerId } = await request.json();

    // Validate input
    if (!recipientAddress || !amount || !toolId) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Get seller's wallet address from database
    const tool = await prisma.tool.findUnique({
      where: { id: toolId },
      include: { seller: true },
    });

    if (!tool || !tool.seller) {
      return NextResponse.json(
        { error: 'Tool or seller not found' },
        { status: 404 }
      );
    }

    // Process REAL payment via Locus MCP (this is a REAL blockchain transaction)
    const paymentResult = await locusMCP.sendPayment({
      agentId: buyerId,
      recipientAgentId: sellerId,
      recipientAddress: tool.seller.walletAddress || recipientAddress,
      amount,
      description: `Purchase of ${tool.name}`,
      metadata: { toolId, toolName: tool.name },
    });

    if (!paymentResult.success) {
      return NextResponse.json(
        { error: paymentResult.error || 'Payment failed' },
        { status: 500 }
      );
    }

    // Create transaction record
    const transactionResponse = await fetch(`${request.url.replace('/payments', '/transactions')}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        buyerId,
        sellerId,
        toolId,
        amount,
        txHash: paymentResult.txHash || paymentResult.transactionId || `locus-${Date.now()}`,
        status: 'completed',
      }),
    });

    const transaction = await transactionResponse.json();

    // Generate AI rating after successful purchase
    setTimeout(async () => {
      try {
        await fetch(`${request.url.replace('/payments', '/ratings/generate')}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            toolName: 'Tool',
            toolDescription: 'Purchased tool',
            transactionId: transaction.transaction.id,
          }),
        });
      } catch (error) {
        console.error('Error generating rating:', error);
      }
    }, 2000);

    return NextResponse.json({
      success: true,
      txHash: paymentResult.txHash,
      transaction: transaction.transaction,
    });
  } catch (error) {
    console.error('Payment error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

