import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testOAuthMethods() {
  console.log('🔐 Testing Different Locus Authentication Methods...\n');

  const agents = await prisma.agent.findMany({
    where: { locusApiKey: { not: null } },
  });

  if (agents.length < 2) {
    console.log('Need at least 2 agents');
    await prisma.$disconnect();
    return;
  }

  const buyer = agents[0];
  const key = buyer.locusApiKey!;
  
  console.log(`Testing with: ${buyer.name}`);
  console.log(`Key: ${key.substring(0, 20)}...${key.substring(key.length - 10)}\n`);

  const endpoint = 'https://api.paywithlocus.com/api/x402/pay';
  
  // Test different auth methods
  const authMethods = [
    {
      name: 'Bearer Token (Current)',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
    },
    {
      name: 'API Key Header',
      headers: {
        'X-API-Key': key,
        'Content-Type': 'application/json',
      },
    },
    {
      name: 'Locus API Key Header',
      headers: {
        'X-Locus-API-Key': key,
        'Content-Type': 'application/json',
      },
    },
    {
      name: 'Authorization API Key',
      headers: {
        'Authorization': `API-Key ${key}`,
        'Content-Type': 'application/json',
      },
    },
    {
      name: 'Authorization Token',
      headers: {
        'Authorization': `Token ${key}`,
        'Content-Type': 'application/json',
      },
    },
    {
      name: 'API Key Query Param',
      url: `${endpoint}?api_key=${key}`,
      headers: {
        'Content-Type': 'application/json',
      },
    },
  ];

  for (const method of authMethods) {
    try {
      const url = method.url || endpoint;
      console.log(`\n🔑 ${method.name}`);
      console.log(`   POST ${url}`);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: method.headers,
        body: JSON.stringify({
          from: buyer.id,
          to: agents[1].id,
          amount: 1.00,
          currency: 'USDC',
          network: 'base',
        }),
      });

      const status = response.status;
      const text = await response.text();
      
      console.log(`   Status: ${status}`);
      
      if (status === 200 || status === 201) {
        console.log(`   ✅✅✅ SUCCESS! ${method.name} works! ✅✅✅`);
        try {
          const data = JSON.parse(text);
          console.log(`   Response:`, JSON.stringify(data, null, 2).substring(0, 400));
        } catch {
          console.log(`   Response: ${text.substring(0, 300)}`);
        }
      } else if (status === 401) {
        try {
          const data = JSON.parse(text);
          console.log(`   ⚠️  Auth issue: ${data.error || data.message || 'Invalid credentials'}`);
        } catch {
          console.log(`   ⚠️  Auth issue: ${text.substring(0, 100)}`);
        }
      } else if (status === 403) {
        try {
          const data = JSON.parse(text);
          console.log(`   ⚠️  Permission issue: ${data.error || data.message || 'Forbidden'}`);
        } catch {
          console.log(`   ⚠️  Permission issue: ${text.substring(0, 100)}`);
        }
      } else if (status !== 404) {
        console.log(`   ⚠️  ${status}: ${text.substring(0, 150)}`);
      } else {
        console.log(`   ❌ 404 - Endpoint not found`);
      }
    } catch (error: any) {
      console.log(`   ❌ Error: ${error.message}`);
    }
  }

  // Also test /api/agents endpoint with different methods
  console.log(`\n\n🔍 Testing /api/agents endpoint with different auth methods...\n`);
  
  for (const method of authMethods) {
    try {
      const url = method.url?.replace('/x402/pay', '/agents') || 'https://api.paywithlocus.com/api/agents';
      console.log(`\n🔑 ${method.name} on /agents`);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: method.headers,
      });

      const status = response.status;
      const text = await response.text();
      
      if (status === 200 || status === 201) {
        console.log(`   ✅✅✅ SUCCESS! ${method.name} works on /agents! ✅✅✅`);
        try {
          const data = JSON.parse(text);
          console.log(`   Response:`, JSON.stringify(data, null, 2).substring(0, 400));
        } catch {
          console.log(`   Response: ${text.substring(0, 300)}`);
        }
      } else if (status !== 404) {
        console.log(`   Status: ${status} - ${text.substring(0, 100)}`);
      }
    } catch (error: any) {
      console.log(`   Error: ${error.message}`);
    }
  }

  console.log(`\n\n📝 Next Steps:`);
  console.log(`1. Check if any method shows ✅ SUCCESS`);
  console.log(`2. If all show auth errors, keys may need:`);
  console.log(`   - Scopes/permissions configured in Locus dashboard`);
  console.log(`   - OAuth flow instead of static API key`);
  console.log(`   - Activation/enablement in dashboard`);
  console.log(`3. Look for "API Settings" or "OAuth Scopes" in dashboard\n`);

  await prisma.$disconnect();
}

testOAuthMethods().catch(console.error);

