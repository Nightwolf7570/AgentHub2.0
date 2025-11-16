// Test making a REAL payment using MCP
import { MCPClientCredentials } from '@locus-technologies/langchain-mcp-m2m';
import { readFileSync } from 'fs';
import { join } from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Load .env
try {
  const envFile = readFileSync(join(process.cwd(), '.env'), 'utf-8');
  envFile.split('\n').forEach(line => {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, '');
    }
  });
} catch (e) {
  console.log('⚠️  Could not load .env file');
}

async function testMCPPayment() {
  console.log('🧪 Testing REAL Payment via MCP...\n');

  const clientId = process.env.LOCUS_CLIENT_ID;
  const clientSecret = process.env.LOCUS_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.log('❌ Missing OAuth credentials!\n');
    return;
  }

  // Get agents with wallet addresses
  const allAgents = await prisma.agent.findMany({
    where: { isActive: true },
  });
  const agents = allAgents.filter(a => a.walletAddress).slice(0, 2);

  if (agents.length < 2) {
    console.log('❌ Need at least 2 agents with wallet addresses');
    await prisma.$disconnect();
    return;
  }

  const buyer = agents[0];
  const seller = agents[1];

  console.log(`Buyer: ${buyer.name} (${buyer.walletAddress?.substring(0, 10)}...)`);
  console.log(`Seller: ${seller.name} (${seller.walletAddress?.substring(0, 10)}...)\n`);

  try {
    console.log('1. Initializing MCP client...');
    const client = new MCPClientCredentials({
      mcpServers: {
        'locus': {
          url: 'https://mcp.paywithlocus.com/mcp',
          auth: {
            clientId: clientId,
            clientSecret: clientSecret
          }
        }
      }
    });

    await client.initializeConnections();
    console.log('✅ Connected\n');

    console.log('2. Getting payment context (balance)...');
    const tools = await client.getTools();
    const contextTool = tools.find(t => t.name === 'get_payment_context');
    
    if (!contextTool) {
      throw new Error('get_payment_context tool not found');
    }

    const context = await contextTool.invoke({});
    console.log('✅ Got payment context');
    console.log(`   Balance: $${JSON.parse(JSON.stringify(context)).balance || 'unknown'}\n`);

    console.log('3. Testing REAL payment...');
    console.log(`   🔴 THIS WILL SEND REAL USDC! 🔴\n`);
    
    const sendTool = tools.find(t => t.name === 'send_to_address');
    if (!sendTool) {
      throw new Error('send_to_address tool not found');
    }

    // Small test amount
    const testAmount = 0.01;
    console.log(`   Amount: $${testAmount} USDC`);
    console.log(`   To: ${seller.walletAddress}\n`);

    const result = await sendTool.invoke({
      address: seller.walletAddress!,
      amount: testAmount, // Must be number
      memo: 'Test payment from AgentHub',
    });

    console.log('✅ Payment result:', JSON.stringify(result, null, 2));
    console.log('\n✅✅✅ REAL PAYMENT TEST COMPLETE! ✅✅✅\n');

  } catch (error: any) {
    console.error(`❌ Error: ${error.message}\n`);
    if (error.stack) {
      console.error(error.stack.substring(0, 300));
    }
  }

  await prisma.$disconnect();
}

testMCPPayment().catch(console.error);

