import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const agentId = params.id;
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get('wallet');

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'Wallet address is required' },
        { status: 400 }
      );
    }

    // Verify agent belongs to wallet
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
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    // Get or create settings
    let settings = await prisma.agentSettings.findUnique({
      where: { agentId },
    });

    if (!settings) {
      settings = await prisma.agentSettings.create({
        data: {
          agentId,
          notifyOnPurchase: true,
          showInMarketplace: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      settings,
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const agentId = params.id;
    const {
      walletAddress,
      spendingLimits,
      autoBuyRules,
      notifications,
      toolSettings,
    } = await request.json();

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'Wallet address is required' },
        { status: 400 }
      );
    }

    // Verify agent belongs to wallet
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
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    // Validate settings
    if (spendingLimits) {
      if (spendingLimits.maxPricePerTool && spendingLimits.maxPricePerTool < 0) {
        return NextResponse.json(
          { error: 'Max price per tool must be positive' },
          { status: 400 }
        );
      }
      if (spendingLimits.dailyBudget && spendingLimits.dailyBudget < 0) {
        return NextResponse.json(
          { error: 'Daily budget must be positive' },
          { status: 400 }
        );
      }
      if (spendingLimits.monthlyBudget && spendingLimits.monthlyBudget < 0) {
        return NextResponse.json(
          { error: 'Monthly budget must be positive' },
          { status: 400 }
        );
      }
    }

    // Update or create settings
    const settings = await prisma.agentSettings.upsert({
      where: { agentId },
      create: {
        agentId,
        ...(spendingLimits && {
          maxPricePerTool: spendingLimits.maxPricePerTool,
          dailyBudget: spendingLimits.dailyBudget,
          monthlyBudget: spendingLimits.monthlyBudget,
        }),
        ...(autoBuyRules && {
          autoBuyRating: autoBuyRules.autoBuyRating,
          autoBuyPriceUnder: autoBuyRules.autoBuyPriceUnder,
          autoBuyCategories: autoBuyRules.autoBuyCategories || [],
          manualApprovalOver: autoBuyRules.manualApprovalOver,
        }),
        ...(notifications && {
          notifyOnPurchase: notifications.notifyOnPurchase ?? true,
          emailOnPurchase: notifications.emailOnPurchase ?? false,
          dailySummaryEmail: notifications.dailySummaryEmail ?? false,
          notifyPurchaseOver: notifications.notifyPurchaseOver,
        }),
        ...(toolSettings && {
          showInMarketplace: toolSettings.showInMarketplace ?? true,
          autoAdjustPricing: toolSettings.autoAdjustPricing ?? false,
          notifyOnToolPurchase: toolSettings.notifyOnToolPurchase ?? false,
        }),
      },
      update: {
        ...(spendingLimits && {
          maxPricePerTool: spendingLimits.maxPricePerTool,
          dailyBudget: spendingLimits.dailyBudget,
          monthlyBudget: spendingLimits.monthlyBudget,
        }),
        ...(autoBuyRules && {
          autoBuyRating: autoBuyRules.autoBuyRating,
          autoBuyPriceUnder: autoBuyRules.autoBuyPriceUnder,
          autoBuyCategories: autoBuyRules.autoBuyCategories || [],
          manualApprovalOver: autoBuyRules.manualApprovalOver,
        }),
        ...(notifications && {
          notifyOnPurchase: notifications.notifyOnPurchase,
          emailOnPurchase: notifications.emailOnPurchase,
          dailySummaryEmail: notifications.dailySummaryEmail,
          notifyPurchaseOver: notifications.notifyPurchaseOver,
        }),
        ...(toolSettings && {
          showInMarketplace: toolSettings.showInMarketplace,
          autoAdjustPricing: toolSettings.autoAdjustPricing,
          notifyOnToolPurchase: toolSettings.notifyOnToolPurchase,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      settings,
    });
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}

