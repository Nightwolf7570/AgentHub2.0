import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendUSDCPayment } from '@/lib/locus';
import { randomBytes } from 'crypto';

const PUBLISHING_FEE = 1.0; // $1 USDC

export async function POST(request: Request) {
  try {
    const {
      agentId,
      name,
      description,
      category,
      price,
      endpoint,
      exampleRequest,
      expectedResponse,
      walletAddress, // User's wallet for verification
    } = await request.json();

    // Validate inputs
    if (!agentId || !name || !description || !category || !price || !endpoint) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Validate agent exists and belongs to user
    const agent = await prisma.agent.findUnique({
      where: { id: agentId },
    });

    if (!agent) {
      return NextResponse.json(
        { error: 'Agent not found' },
        { status: 404 }
      );
    }

    if (agent.walletAddress !== walletAddress) {
      return NextResponse.json(
        { error: 'Unauthorized: Agent does not belong to this wallet' },
        { status: 403 }
      );
    }

    if (agent.type !== 'seller' && agent.type !== 'both') {
      return NextResponse.json(
        { error: 'Agent must be a seller or both type to list tools' },
        { status: 400 }
      );
    }

    // Validate price
    const toolPrice = parseFloat(price);
    if (isNaN(toolPrice) || toolPrice < 0.01) {
      return NextResponse.json(
        { error: 'Price must be at least $0.01 USDC' },
        { status: 400 }
      );
    }

    // Validate endpoint URL
    try {
      new URL(endpoint);
    } catch {
      return NextResponse.json(
        { error: 'Invalid endpoint URL' },
        { status: 400 }
      );
    }

    // Check agent balance for publishing fee
    if (agent.balance < PUBLISHING_FEE) {
      return NextResponse.json(
        { error: `Insufficient balance. Publishing costs $${PUBLISHING_FEE} USDC` },
        { status: 400 }
      );
    }

    // Charge publishing fee
    // Note: In production, this would be sent to a platform wallet
    // For now, we'll deduct from agent balance
    const updatedAgent = await prisma.agent.update({
      where: { id: agentId },
      data: {
        balance: {
          decrement: PUBLISHING_FEE,
        },
      },
    });

    // Generate unique tool ID
    const toolId = `tool_${randomBytes(4).toString('hex')}`;

    // Create tool in database
    const tool = await prisma.tool.create({
      data: {
        id: toolId,
        agentId,
        name: name.trim(),
        description: description.trim(),
        category,
        price: toolPrice,
        endpoint,
        isActive: true,
        totalSales: 0,
      },
    });

    // In production, you would send the publishing fee to a platform wallet
    // For now, we'll just record it
    const publishTxHash = `publish_${Date.now()}_${randomBytes(8).toString('hex')}`;

    return NextResponse.json({
      success: true,
      toolId: tool.id,
      publishTxHash,
      message: `Tool published successfully! $${PUBLISHING_FEE} USDC publishing fee deducted.`,
    });
  } catch (error) {
    console.error('Error creating tool:', error);
    return NextResponse.json(
      { error: 'Failed to create tool' },
      { status: 500 }
    );
  }
}

