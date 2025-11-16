// Test Locus MCP (Model Context Protocol) integration
// This uses the same approach as the new project

import { MCPClientCredentials } from '@locus-technologies/langchain-mcp-m2m';
import { readFileSync } from 'fs';
import { join } from 'path';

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

async function testLocusMCP() {
  console.log('🔧 Testing Locus MCP Integration...\n');

  const clientId = process.env.LOCUS_CLIENT_ID;
  const clientSecret = process.env.LOCUS_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.log('❌ Missing OAuth credentials!\n');
    console.log('Please add to .env:');
    console.log('LOCUS_CLIENT_ID="your_client_id"');
    console.log('LOCUS_CLIENT_SECRET="your_client_secret"\n');
    return;
  }

  console.log(`Client ID: ${clientId.substring(0, 15)}...`);
  console.log(`Client Secret: ${clientSecret.substring(0, 10)}...\n`);

  try {
    console.log('1. Creating MCP client with OAuth Client Credentials...');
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

    console.log('✅ MCP client created\n');

    console.log('2. Connecting to Locus MCP server...');
    await client.initializeConnections();
    console.log('✅ Connected to Locus MCP server!\n');

    console.log('3. Loading available tools...');
    const tools = await client.getTools();
    console.log(`✅ Loaded ${tools.length} tools from Locus\n`);

    if (tools.length > 0) {
      console.log('Available tools:');
      tools.forEach((tool, index) => {
        console.log(`   ${index + 1}. ${tool.name}`);
        if (tool.description) {
          console.log(`      ${tool.description.substring(0, 80)}...`);
        }
      });
      console.log('');
    }

    console.log('✅✅✅ SUCCESS! Locus MCP is working! ✅✅✅\n');
    console.log('Next steps:');
    console.log('1. We can now use these tools in the trading engine');
    console.log('2. Update the Locus library to use MCP instead of direct API');
    console.log('3. Start making real payments!\n');

  } catch (error: any) {
    console.log(`❌ Error: ${error.message}\n`);
    console.log('Stack:', error.stack?.substring(0, 300));
    console.log('\nThis might mean:');
    console.log('1. MCP server is down');
    console.log('2. Credentials are incorrect');
    console.log('3. Network issue');
  }
}

testLocusMCP().catch(console.error);

