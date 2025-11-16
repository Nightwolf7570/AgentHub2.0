// Inspect MCP tools to see their schemas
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
} catch (e) {}

async function inspectTools() {
  const clientId = process.env.LOCUS_CLIENT_ID;
  const clientSecret = process.env.LOCUS_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.log('❌ Missing credentials');
    return;
  }

  const client = new MCPClientCredentials({
    mcpServers: {
      'locus': {
        url: 'https://mcp.paywithlocus.com/mcp',
        auth: { clientId, clientSecret }
      }
    }
  });

  await client.initializeConnections();
  const tools = await client.getTools();

  console.log('📋 MCP Tools Schema:\n');
  tools.forEach(tool => {
    console.log(`Tool: ${tool.name}`);
    console.log(`Description: ${tool.description}`);
    if ('schema' in tool && tool.schema) {
      console.log(`Schema:`, JSON.stringify(tool.schema, null, 2));
    }
    console.log('');
  });
}

inspectTools().catch(console.error);

