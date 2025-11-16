// Load .env manually
import { readFileSync } from 'fs';
import { join } from 'path';

try {
  const envFile = readFileSync(join(process.cwd(), '.env'), 'utf-8');
  envFile.split('\n').forEach(line => {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, '');
    }
  });
} catch (e) {
  // .env file not found, that's okay
}

async function testOAuthClientCredentials() {
  console.log('🔐 Testing OAuth Client Credentials Flow...\n');

  const clientId = process.env.LOCUS_CLIENT_ID;
  const clientSecret = process.env.LOCUS_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.log('❌ Missing OAuth credentials!\n');
    console.log('Please add to .env:');
    console.log('LOCUS_CLIENT_ID="your_client_id"');
    console.log('LOCUS_CLIENT_SECRET="your_client_secret"\n');
    return;
  }

  console.log(`Client ID: ${clientId}`);
  console.log(`Client Secret: ${clientSecret.substring(0, 10)}...\n`);

  // Try OAuth token endpoints
  const tokenEndpoints = [
    'https://api.paywithlocus.com/api/oauth/token',
    'https://api.paywithlocus.com/oauth/token',
    'https://api.paywithlocus.com/api/v1/oauth/token',
    'https://mcp.paywithlocus.com/oauth/token',
    'https://mcp.paywithlocus.com/mcp/oauth/token',
  ];

  console.log('🔑 Testing OAuth token endpoints...\n');

  for (const endpoint of tokenEndpoints) {
    try {
      console.log(`Testing: POST ${endpoint}`);
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json',
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: clientId,
          client_secret: clientSecret,
        }),
      });

      const status = response.status;
      const text = await response.text();
      
      console.log(`   Status: ${status}`);
      
      if (status === 200 || status === 201) {
        console.log(`   ✅✅✅ SUCCESS! Got access token! ✅✅✅\n`);
        try {
          const data = JSON.parse(text);
          console.log(`   Token Response:`, JSON.stringify(data, null, 2));
          
          // Test the access token
          if (data.access_token) {
            console.log(`\n   🧪 Testing access token on /api/agents...`);
            const testResponse = await fetch('https://api.paywithlocus.com/api/agents', {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${data.access_token}`,
                'Content-Type': 'application/json',
              },
            });
            
            const testStatus = testResponse.status;
            const testText = await testResponse.text();
            console.log(`   Status: ${testStatus}`);
            if (testStatus === 200) {
              console.log(`   ✅✅✅ Access token works! ✅✅✅`);
              try {
                const testData = JSON.parse(testText);
                console.log(`   Response:`, JSON.stringify(testData, null, 2).substring(0, 500));
              } catch {
                console.log(`   Response: ${testText.substring(0, 200)}`);
              }
            } else {
              console.log(`   Response: ${testText.substring(0, 150)}`);
            }
          }
        } catch {
          console.log(`   Response: ${text.substring(0, 200)}`);
        }
        return; // Found working endpoint
      } else {
        console.log(`   Response: ${text.substring(0, 150)}\n`);
      }
    } catch (error: any) {
      console.log(`   ❌ Error: ${error.message}\n`);
    }
  }

  // Also test MCP endpoint
  console.log('\n🔍 Testing MCP server connection...\n');
  try {
    console.log('Testing: https://mcp.paywithlocus.com/mcp');
    const mcpResponse = await fetch('https://mcp.paywithlocus.com/mcp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'initialize',
        id: 1,
      }),
    });
    
    console.log(`   Status: ${mcpResponse.status}`);
    const mcpText = await mcpResponse.text();
    console.log(`   Response: ${mcpText.substring(0, 200)}\n`);
  } catch (error: any) {
    console.log(`   ❌ Error: ${error.message}\n`);
  }
}

testOAuthClientCredentials().catch(console.error);

