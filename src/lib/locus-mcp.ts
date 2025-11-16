// Locus MCP (Model Context Protocol) integration for REAL payments
// Uses OAuth Client Credentials and MCP tools for actual USDC transactions

import { MCPClientCredentials } from '@locus-technologies/langchain-mcp-m2m';

export interface PaymentParams {
  agentId: string;
  recipientAgentId: string;
  recipientAddress?: string; // Wallet address or contact number
  amount: number;
  description: string;
  metadata?: Record<string, any>;
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  txHash?: string;
  error?: string;
}

export interface PaymentContext {
  budget: number;
  spent: number;
  balance: number;
  contacts?: Array<{ number: string; name?: string }>;
}

class LocusMCP {
  private client: MCPClientCredentials | null = null;
  private initialized: boolean = false;
  private clientId: string;
  private clientSecret: string;

  constructor() {
    this.clientId = process.env.LOCUS_CLIENT_ID || '';
    this.clientSecret = process.env.LOCUS_CLIENT_SECRET || '';
  }

  // Initialize MCP connection
  private async ensureInitialized(): Promise<void> {
    // Always re-read from process.env to ensure we have the latest credentials
    // This is important if .env was updated or if CLI uses different credentials
    const currentClientId = process.env.LOCUS_CLIENT_ID || '';
    const currentClientSecret = process.env.LOCUS_CLIENT_SECRET || '';
    
    // If credentials changed, reset the connection
    if (this.initialized && this.client && 
        (this.clientId !== currentClientId || this.clientSecret !== currentClientSecret)) {
      console.log('🔄 Credentials changed, reinitializing MCP connection...');
      this.initialized = false;
      this.client = null;
    }

    if (this.initialized && this.client) {
      return;
    }

    // Update stored credentials - trim whitespace to avoid issues
    this.clientId = currentClientId.trim();
    this.clientSecret = currentClientSecret.trim();

    if (!this.clientId || !this.clientSecret) {
      throw new Error('LOCUS_CLIENT_ID and LOCUS_CLIENT_SECRET must be set in .env');
    }

    try {
      this.client = new MCPClientCredentials({
        mcpServers: {
          'locus': {
            url: 'https://mcp.paywithlocus.com/mcp',
            auth: {
              clientId: this.clientId,
              clientSecret: this.clientSecret
            }
          }
        }
      });

      await this.client.initializeConnections();
      this.initialized = true;
      console.log('✅ Locus MCP initialized');
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error(`❌ Initialization error details:`, errorMsg);
      
      // Check if it's a credentials error
      if (errorMsg.includes('invalid_client') || errorMsg.includes('invalid_client_secret')) {
        console.error(`\n⚠️  CREDENTIALS ERROR DETECTED`);
        console.error(`   The OAuth server (AWS Cognito) is rejecting these credentials.`);
        console.error(`   This usually means:`);
        console.error(`   1. The credentials are not registered for the MCP server`);
        console.error(`   2. The credentials are for a different Cognito user pool`);
        console.error(`   3. The Client Secret was copied incorrectly`);
        console.error(`\n   Please verify in your Locus dashboard:`);
        console.error(`   - Are these OAuth Client Credentials (not API keys)?`);
        console.error(`   - Are they specifically for MCP server access?`);
        console.error(`   - Is the Client Secret exactly as shown (no extra spaces)?`);
      }
      
      throw new Error(`Failed to initialize Locus MCP: ${errorMsg}`);
    }
  }

  // Get payment context (budget, balance, contacts)
  async getPaymentContext(): Promise<PaymentContext> {
    await this.ensureInitialized();
    
    if (!this.client) {
      throw new Error('MCP client not initialized');
    }

    try {
      const tools = await this.client.getTools();
      const getContextTool = tools.find(t => t.name === 'get_payment_context');
      
      if (!getContextTool) {
        throw new Error('get_payment_context tool not available');
      }

      // Call the tool using MCP - need to use the tool's invoke method
      // MCP tools are LangChain tools, so we need to invoke them properly
      const result = await getContextTool.invoke({});
      
      // Parse the result - MCP tools return structured data or human-readable strings
      let parsed: any;
      if (typeof result === 'string') {
        try {
          // Try parsing as JSON first
          parsed = JSON.parse(result);
        } catch {
          // If not JSON, parse the human-readable string format
          // Format: "Agent: Name\n\nBudget Status:\n  Remaining: $X USDC out of $Y USDC\n  Spent: $Z USDC\n..."
          const remainingMatch = result.match(/Remaining:\s*\$([\d.]+)\s*USDC/);
          const budgetMatch = result.match(/out of\s*\$([\d.]+)\s*USDC/);
          const spentMatch = result.match(/Spent:\s*\$([\d.]+)\s*USDC/);
          
          parsed = {
            balance: remainingMatch ? parseFloat(remainingMatch[1]) : 0,
            budget: budgetMatch ? parseFloat(budgetMatch[1]) : 0,
            spent: spentMatch ? parseFloat(spentMatch[1]) : 0,
            raw: result, // Keep raw for debugging
          };
        }
      } else {
        parsed = result;
      }
      
      const context = {
        budget: parsed.budget || parsed.totalBudget || parsed.total_budget || 0,
        spent: parsed.spent || parsed.totalSpent || parsed.total_spent || 0,
        balance: parsed.balance || parsed.availableBalance || parsed.available_balance || parsed.available || parsed.remaining || 0,
        contacts: parsed.contacts || parsed.whitelistedContacts || parsed.whitelisted_contacts || [],
      };
      
      return context;
    } catch (error) {
      console.error('Error getting payment context:', error);
      throw error;
    }
  }

  // Send payment to a wallet address (REAL payment)
  async sendToAddress(address: string, amount: number, description?: string): Promise<PaymentResult> {
    // SAFETY CHECK: Prevent payments unless explicitly enabled
    // Re-read from process.env to ensure we have the latest value
    const realPaymentsEnabled = process.env.ENABLE_REAL_PAYMENTS === 'true';
    
    if (!realPaymentsEnabled) {
      console.warn('⚠️  REAL PAYMENTS DISABLED - Set ENABLE_REAL_PAYMENTS=true to enable');
      console.warn(`   Current value: "${process.env.ENABLE_REAL_PAYMENTS}"`);
      return {
        success: false,
        error: 'Real payments are disabled. Set ENABLE_REAL_PAYMENTS=true in .env to enable.',
      };
    }
    
    console.log('✅ Real payments check passed - proceeding with payment');

    await this.ensureInitialized();
    
    if (!this.client) {
      throw new Error('MCP client not initialized');
    }

    try {
      const tools = await this.client.getTools();
      const sendTool = tools.find(t => t.name === 'send_to_address');
      
      if (!sendTool) {
        throw new Error('send_to_address tool not available');
      }

      console.log(`💰 Sending REAL payment: $${amount} USDC to ${address.substring(0, 10)}...`);
      
      // Call the MCP tool - THIS IS A REAL PAYMENT
      // Schema: { address: string, amount: number, memo: string }
      const result = await sendTool.invoke({
        address: address,
        amount: amount, // Must be a number, not string
        memo: description || 'Agent payment',
      });

      // Parse result to get transaction ID/hash
      // MCP returns a string with transaction details
      let txHash: string | undefined;
      let transactionId: string | undefined;

      if (typeof result === 'string') {
        // Extract transaction ID from the response string
        const txIdMatch = result.match(/Transaction ID: ([a-f0-9-]+)/i);
        const hashMatch = result.match(/Hash: (0x[a-f0-9]+)/i) || result.match(/(0x[a-f0-9]{64})/);
        
        if (txIdMatch) {
          transactionId = txIdMatch[1];
        }
        if (hashMatch) {
          txHash = hashMatch[1];
        }
        
        // Try parsing as JSON if possible
        try {
          const parsed = JSON.parse(result);
          txHash = parsed.txHash || parsed.transactionHash || parsed.hash || txHash;
          transactionId = parsed.id || parsed.transactionId || parsed.transaction_id || transactionId;
        } catch {
          // Not JSON, that's okay - we extracted from string
        }
      } else if (result && typeof result === 'object') {
        txHash = result.txHash || result.transactionHash || result.hash;
        transactionId = result.id || result.transactionId || result.transaction_id;
      }

      // If we got a transaction ID but no hash, that's okay - hash comes later
      if (!transactionId && !txHash) {
        console.warn('Payment may have succeeded but no transaction ID returned:', result);
      }

      console.log(`✅ REAL payment successful! TX: ${txHash || 'pending'}`);

      return {
        success: true,
        transactionId,
        txHash,
      };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error('❌ REAL payment failed:', errorMsg);
      return {
        success: false,
        error: errorMsg,
      };
    }
  }

  // Send payment to a whitelisted contact (REAL payment)
  async sendToContact(contactNumber: string, amount: number, description?: string): Promise<PaymentResult> {
    // SAFETY CHECK: Prevent payments unless explicitly enabled
    // Re-read from process.env to ensure we have the latest value
    const realPaymentsEnabled = process.env.ENABLE_REAL_PAYMENTS === 'true';
    
    if (!realPaymentsEnabled) {
      console.warn('⚠️  REAL PAYMENTS DISABLED - Set ENABLE_REAL_PAYMENTS=true to enable');
      console.warn(`   Current value: "${process.env.ENABLE_REAL_PAYMENTS}"`);
      return {
        success: false,
        error: 'Real payments are disabled. Set ENABLE_REAL_PAYMENTS=true in .env to enable.',
      };
    }
    
    console.log('✅ Real payments check passed - proceeding with payment');

    await this.ensureInitialized();
    
    if (!this.client) {
      throw new Error('MCP client not initialized');
    }

    try {
      const tools = await this.client.getTools();
      const sendTool = tools.find(t => t.name === 'send_to_contact');
      
      if (!sendTool) {
        throw new Error('send_to_contact tool not available');
      }

      console.log(`💰 Sending REAL payment: $${amount} USDC to contact ${contactNumber}`);
      
      // Schema: { contact_number: number, amount: number, memo: string }
      const result = await sendTool.invoke({
        contact_number: parseInt(contactNumber) || 1,
        amount: amount, // Must be a number
        memo: description || 'Agent payment',
      });

      let txHash: string | undefined;
      let transactionId: string | undefined;

      if (typeof result === 'string') {
        const txIdMatch = result.match(/Transaction ID: ([a-f0-9-]+)/i);
        const hashMatch = result.match(/Hash: (0x[a-f0-9]+)/i) || result.match(/(0x[a-f0-9]{64})/);
        
        if (txIdMatch) {
          transactionId = txIdMatch[1];
        }
        if (hashMatch) {
          txHash = hashMatch[1];
        }
        
        try {
          const parsed = JSON.parse(result);
          txHash = parsed.txHash || parsed.transactionHash || parsed.hash || txHash;
          transactionId = parsed.id || parsed.transactionId || parsed.transaction_id || transactionId;
        } catch {
          // Not JSON, that's okay
        }
      } else if (result && typeof result === 'object') {
        txHash = result.txHash || result.transactionHash || result.hash;
        transactionId = result.id || result.transactionId || result.transaction_id;
      }

      console.log(`✅ REAL payment successful! TX: ${txHash || 'pending'}`);

      return {
        success: true,
        transactionId,
        txHash,
      };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error('❌ REAL payment failed:', errorMsg);
      return {
        success: false,
        error: errorMsg,
      };
    }
  }

  // Main payment method - tries address first, then contact
  async sendPayment(params: PaymentParams): Promise<PaymentResult> {
    // If we have a wallet address, use send_to_address
    if (params.recipientAddress && params.recipientAddress.startsWith('0x')) {
      return this.sendToAddress(
        params.recipientAddress,
        params.amount,
        params.description
      );
    }

    // Otherwise, try to find contact number
    // For now, we'll need wallet addresses for agent-to-agent payments
    // In the future, we could maintain a contact registry
    
    if (params.recipientAddress) {
      // Assume it's a contact number if not a wallet address
      return this.sendToContact(
        params.recipientAddress,
        params.amount,
        params.description
      );
    }

    return {
      success: false,
      error: 'No recipient address or contact number provided',
    };
  }

  // Get balance from payment context
  async getBalance(): Promise<{ balance: number; spent: number; budget: number }> {
    const context = await this.getPaymentContext();
    return {
      balance: context.balance,
      spent: context.spent,
      budget: context.budget,
    };
  }

  // Check if MCP is configured
  isConfigured(): boolean {
    // Re-read from process.env in case .env was loaded after module import
    if (!this.clientId || !this.clientSecret) {
      this.clientId = process.env.LOCUS_CLIENT_ID || '';
      this.clientSecret = process.env.LOCUS_CLIENT_SECRET || '';
    }
    return !!this.clientId && !!this.clientSecret;
  }
}

// Export singleton instance
export const locusMCP = new LocusMCP();

