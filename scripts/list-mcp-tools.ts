// List all available MCP tools to see what's available
import { readFileSync } from 'fs';
import { join } from 'path';

// Load .env file FIRST
try {
  const envFile = readFileSync(join(process.cwd(), '.env'), 'utf-8');
  envFile.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const match = trimmed.match(/^([^=]+)=(.*)$/);
      if (match) {
        const value = match[2].replace(/^["']|["']$/g, '');
        process.env[match[1]] = value;
      }
    }
  });
} catch (e) {
  console.log('⚠️  Could not load .env file');
}

import { locusMCP } from '../src/lib/locus-mcp';
import { MCPClientCredentials } from '@locus-technologies/langchain-mcp-m2m';

async function listTools() {
  console.log('🔍 Listing all available MCP tools...\n');

  try {
    const clientId = process.env.LOCUS_CLIENT_ID;
    const clientSecret = process.env.LOCUS_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      console.log('❌ Missing credentials');
      return;
    }

    console.log('🔧 Initializing MCP client...');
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
    console.log('✅ MCP client initialized\n');

    const tools = await client.getTools();
    console.log(`📋 Found ${tools.length} tools:\n`);

    tools.forEach((tool, index) => {
      console.log(`${index + 1}. ${tool.name}`);
      if (tool.description) {
        console.log(`   Description: ${tool.description}`);
      }
      if (tool.schema) {
        console.log(`   Schema: ${JSON.stringify(tool.schema, null, 2)}`);
      }
      console.log('');
    });

    // Try to find balance-related tools
    console.log('\n🔍 Balance-related tools:');
    const balanceTools = tools.filter(t => 
      t.name.toLowerCase().includes('balance') || 
      t.name.toLowerCase().includes('wallet') ||
      t.name.toLowerCase().includes('fund') ||
      t.name.toLowerCase().includes('context')
    );
    
    if (balanceTools.length > 0) {
      balanceTools.forEach(tool => {
        console.log(`   - ${tool.name}: ${tool.description || 'No description'}`);
      });
    } else {
      console.log('   No balance-specific tools found');
    }

  } catch (error: any) {
    console.error('❌ Error:', error.message);
    console.error('   Stack:', error.stack);
  }
}

listTools().catch(console.error);

