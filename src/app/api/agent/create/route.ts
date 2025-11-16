import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createAgentWallet } from '@/lib/locus';
import { randomBytes } from 'crypto';

export async function POST(request: Request) {
  try {
    const { name, type, initialDeposit, walletAddress } = await request.json();

    // Validate inputs
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Agent name is required' },
        { status: 400 }
      );
    }

    if (!type || !['buyer', 'seller', 'both'].includes(type)) {
      return NextResponse.json(
        { error: 'Agent type must be buyer, seller, or both' },
        { status: 400 }
      );
    }

    if (!walletAddress || typeof walletAddress !== 'string') {
      return NextResponse.json(
        { error: 'Wallet address is required' },
        { status: 400 }
      );
    }

    const deposit = parseFloat(initialDeposit) || 0;
    if (deposit < 0) {
      return NextResponse.json(
        { error: 'Initial deposit cannot be negative' },
        { status: 400 }
      );
    }

    // Generate unique agent ID
    const agentId = `agent_${randomBytes(4).toString('hex')}`;

    // Generate API key (32 bytes hex)
    const apiKey = randomBytes(32).toString('hex');

    // Create Locus wallet for agent
    // Note: In production, this would use actual Locus API
    let locusWallet;
    try {
      locusWallet = await createAgentWallet(apiKey);
    } catch (locusError: any) {
      console.error('Locus wallet creation error:', locusError);
      // If Locus fails, create a mock wallet address for demo purposes
      locusWallet = {
        address: `0x${randomBytes(20).toString('hex')}`,
      };
      console.log('Using mock wallet address:', locusWallet.address);
    }

    // Create agent in database
    const agent = await prisma.agent.create({
      data: {
        id: agentId,
        name: name.trim(),
        type,
        walletAddress,
        locusWallet: locusWallet.address,
        apiKey,
        balance: deposit,
      },
    });

    // Create default settings
    await prisma.agentSettings.create({
      data: {
        agentId: agent.id,
        notifyOnPurchase: true,
        showInMarketplace: true,
      },
    });

    return NextResponse.json({
      success: true,
      agentId: agent.id,
      apiKey: agent.apiKey,
      locusWallet: agent.locusWallet,
    });
  } catch (error: any) {
    console.error('Error creating agent:', error);
    console.error('Error details:', {
      message: error?.message,
      stack: error?.stack,
      name: error?.name,
    });
    
    // Handle unique constraint violations
    if (error?.message?.includes('Unique constraint') || error?.code === 'P2002') {
      return NextResponse.json(
        { error: 'Agent with this name or API key already exists' },
        { status: 409 }
      );
    }

    // Handle Prisma errors
    if (error?.code?.startsWith('P')) {
      return NextResponse.json(
        { error: `Database error: ${error.message || 'Failed to create agent'}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: error?.message || 'Failed to create agent. Please check the console for details.' },
      { status: 500 }
    );
  }
}

