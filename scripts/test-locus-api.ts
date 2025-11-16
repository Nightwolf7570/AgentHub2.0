import { LocusAPI } from '../src/lib/locus';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testLocusAPI() {
  console.log('🔍 Testing Locus API with Per-Agent Keys...\n');

  // Check for agent-specific keys
  const agents = await prisma.agent.findMany();
  let testKey = process.env.LOCUS_API_KEY || '';
  let agentName = '';

  // Find first agent with a key
  if (!testKey && agents.length > 0) {
    for (const agent of agents) {
      const envKey = LocusAPI.getAgentKeyFromEnv(agent.id);
      const key = agent.locusApiKey || envKey;
      
      if (key) {
        testKey = key;
        agentName = agent.name;
        break;
      }
    }
    
    if (testKey) {
      console.log(`Using API key from agent: ${agentName}\n`);
    }
  }

  if (!testKey) {
    console.log('❌ No Locus API key found!');
    console.log('\nOptions:');
    console.log('1. Add to .env: LOCUS_API_KEY="your_key" (for testing)');
    console.log('2. Run: npm run locus:setup (to add per-agent keys)');
    console.log('3. Or add per-agent keys to .env:\n');
    agents.forEach(agent => {
      console.log(`   LOCUS_AGENT_${agent.id.toUpperCase().replace(/-/g, '_')}_KEY="key"`);
    });
    console.log('');
    await prisma.$disconnect();
    return;
  }

  console.log(`API Key: ${testKey.substring(0, 10)}...${testKey.substring(testKey.length - 4)}\n`);

  // Test different possible base URLs
  const baseUrls = [
    'https://api.paywithlocus.com',
    'https://api.locus.ai',
    'https://api.locus.com',
    'https://paywithlocus.com/api',
  ];

  // Test different endpoints
  const testEndpoints = [
    '/v1/agents',
    '/v1/me',
    '/api/v1/agents',
    '/agents',
    '/v1/balance',
    '/api/agents',
  ];

  console.log('Testing API endpoints...\n');

  for (const baseUrl of baseUrls) {
    console.log(`\n📡 Testing: ${baseUrl}`);
    console.log('─'.repeat(60));

    for (const endpoint of testEndpoints) {
      const url = `${baseUrl}${endpoint}`;
      try {
        console.log(`  Testing: ${url}...`);
        
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${testKey}`,
          },
        });

        const status = response.status;
        const statusText = response.statusText;

        if (status === 200 || status === 201) {
          const data = await response.json();
          console.log(`  ✅ SUCCESS (${status})`);
          console.log(`  Response:`, JSON.stringify(data, null, 2).substring(0, 200));
          console.log(`\n  🎯 Working endpoint found: ${url}\n`);
        } else if (status === 401) {
          console.log(`  ⚠️  Auth error (${status}) - API key might be wrong`);
        } else if (status === 404) {
          console.log(`  ❌ Not found (${status})`);
        } else {
          const text = await response.text();
          console.log(`  ⚠️  ${status} ${statusText}`);
          if (text) {
            console.log(`  Response:`, text.substring(0, 100));
          }
        }
      } catch (error: any) {
        console.log(`  ❌ Error: ${error.message}`);
      }
    }
  }

  // Also test with POST to /agents (common pattern)
  console.log(`\n📡 Testing POST /agents...`);
  console.log('─'.repeat(60));
  
  for (const baseUrl of baseUrls) {
    const url = `${baseUrl}/v1/agents`;
    try {
      console.log(`  Testing POST: ${url}...`);
      
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${testKey}`,
          },
        body: JSON.stringify({
          id: 'test-agent',
          name: 'Test Agent',
          budget: 10,
        }),
      });

      const status = response.status;
      let data;
      try {
        data = await response.json();
      } catch {
        const text = await response.text();
        data = { error: text };
      }
      
      if (status === 200 || status === 201) {
        console.log(`  ✅ SUCCESS (${status})`);
        console.log(`  Response:`, JSON.stringify(data, null, 2));
        console.log(`\n  🎯 Working endpoint: POST ${url}\n`);
      } else {
        console.log(`  ⚠️  ${status}`);
        console.log(`  Response:`, JSON.stringify(data, null, 2).substring(0, 200));
      }
    } catch (error: any) {
      console.log(`  ❌ Error: ${error.message}`);
    }
  }

  // Try different auth methods on the promising endpoint
  console.log('\n📡 Testing Different Auth Methods on /api/agents...');
  console.log('─'.repeat(60));
  
  const promisingUrl = 'https://api.paywithlocus.com/api/agents';
  
  const authMethods = [
    { name: 'Bearer Token', header: { 'Authorization': `Bearer ${testKey}` } },
    { name: 'X-API-Key Header', header: { 'X-API-Key': testKey } },
    { name: 'x-api-key Header', header: { 'x-api-key': testKey } },
    { name: 'API-Key Header', header: { 'API-Key': testKey } },
    { name: 'X-Locus-API-Key', header: { 'X-Locus-API-Key': testKey } },
  ];
  
  for (const auth of authMethods) {
    try {
      console.log(`  Testing ${auth.name}...`);
      
      const response = await fetch(promisingUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...auth.header,
        },
      });

      const status = response.status;
      
      if (status === 200 || status === 201) {
        const data = await response.json();
        console.log(`  ✅ SUCCESS (${status}) with ${auth.name}!`);
        console.log(`  Response:`, JSON.stringify(data, null, 2).substring(0, 300));
        console.log(`\n  🎯 Working endpoint: ${promisingUrl}`);
        console.log(`  🎯 Auth method: ${auth.name}\n`);
      } else {
        const text = await response.text().catch(() => '');
        console.log(`  ⚠️  ${status} ${response.statusText}`);
        if (text && text.length < 100) {
          console.log(`  Response: ${text}`);
        }
      }
    } catch (error: any) {
      console.log(`  ❌ Error: ${error.message}`);
    }
  }

  console.log('\n✅ API discovery complete!');
  console.log('\nIf you see any ✅ SUCCESS messages above, those are the working endpoints.');
  console.log('If not, check:');
  console.log('  1. Is your API key correct?');
  console.log('  2. Did you activate API access in Locus dashboard?');
  console.log('  3. Contact Locus support for API documentation\n');
}

testLocusAPI()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

