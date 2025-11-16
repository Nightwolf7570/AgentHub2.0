// Locus integration for wallet creation and payments
// Using the existing MCP client setup
import { locusMCP } from './locus-mcp';
import { randomBytes } from 'crypto';

export interface LocusWallet {
  address: string;
  privateKey?: string;
}

export interface PaymentResult {
  success: boolean;
  txHash?: string;
  transactionId?: string;
  error?: string;
}

/**
 * Create a new Locus wallet for an agent
 * Note: This uses the existing MCP setup - each agent needs their own API credentials
 */
export async function createAgentWallet(apiKey: string): Promise<LocusWallet> {
  // For now, generate a wallet address
  // In production, this would call Locus API to create a wallet
  const address = `0x${randomBytes(20).toString('hex')}`;
  
  return {
    address,
  };
}

/**
 * Send USDC payment from one agent to another via Locus
 */
export async function sendUSDCPayment(
  fromWallet: string,
  toWallet: string,
  amount: number,
  description?: string
): Promise<PaymentResult> {
  try {
    // Use existing locusMCP integration
    const result = await locusMCP.sendPayment({
      agentId: fromWallet, // Using wallet as agentId for now
      recipientAddress: toWallet,
      amount,
      description,
    });

    return {
      success: result.success,
      txHash: result.txHash,
      transactionId: result.transactionId,
      error: result.error,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Payment failed',
    };
  }
}

/**
 * Get USDC balance of an agent wallet
 */
export async function getBalance(wallet: string): Promise<number> {
  try {
    const balanceInfo = await locusMCP.getBalance();
    return balanceInfo.balance || 0;
  } catch (error) {
    console.error('Error getting balance:', error);
    return 0;
  }
}
