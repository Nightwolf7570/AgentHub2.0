import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testClientCredentials() {
  console.log('🔐 Testing Client ID/Secret as Credentials...\n');

  const clientId = '31uc37596dbu5rark8q8o85u0o';
  const clientSecret = '1e7sol58dcm9badkuutag25vi4d18nuhnm43o392or19naodo3mk';

  console.log(`Client ID: ${clientId}`);
  console.log(`Client Secret: ${clientSecret.substring(0, 10)}...\n`);

  const endpoint = 'https://api.paywithlocus.com/api/agents';
  const paymentEndpoint = 'https://api.paywithlocus.com/api/x402/pay';

  // Try different auth methods with Client ID/Secret
  const authMethods = [
    {
      name: 'Basic Auth (Client ID:Secret)',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
    },
    {
      name: 'Bearer Client ID',
      headers: {
        'Authorization': `Bearer ${clientId}`,
        'Content-Type': 'application/json',
      },
    },
    {
      name: 'Bearer Client Secret',
      headers: {
        'Authorization': `Bearer ${clientSecret}`,
        'Content-Type': 'application/json',
      },
    },
    {
      name: 'X-Client-ID Header',
      headers: {
        'X-Client-ID': clientId,
        'X-Client-Secret': clientSecret,
        'Content-Type': 'application/json',
      },
    },
    {
      name: 'X-API-Key Header (Client ID)',
      headers: {
        'X-API-Key': clientId,
        'X-Client-Secret': clientSecret,
        'Content-Type': 'application/json',
      },
    },
    {
      name: 'Authorization: Client-ID',
      headers: {
        'Authorization': `Client-ID ${clientId}`,
        'X-Client-Secret': clientSecret,
        'Content-Type': 'application/json',
      },
    },
  ];

  console.log('🔍 Testing /api/agents endpoint...\n');
  
  for (const method of authMethods) {
    try {
      console.log(`\n🔑 ${method.name}`);
      console.log(`   GET ${endpoint}`);
      
      const response = await fetch(endpoint, {
        method: 'GET',
        headers: method.headers,
      });

      const status = response.status;
      const text = await response.text();
      
      console.log(`   Status: ${status}`);
      
      if (status === 200 || status === 201) {
        console.log(`   ✅✅✅ SUCCESS! ${method.name} works! ✅✅✅\n`);
        try {
          const data = JSON.parse(text);
          console.log(`   Response:`, JSON.stringify(data, null, 2).substring(0, 400));
        } catch {
          console.log(`   Response: ${text.substring(0, 300)}`);
        }
      } else if (status === 401) {
        try {
          const data = JSON.parse(text);
          console.log(`   ⚠️  Auth: ${data.error || data.message || 'Invalid credentials'}`);
        } catch {
          console.log(`   ⚠️  Auth: ${text.substring(0, 100)}`);
        }
      } else if (status === 403) {
        try {
          const data = JSON.parse(text);
          console.log(`   ⚠️  Permission: ${data.error || data.message || 'Forbidden'}`);
        } catch {
          console.log(`   ⚠️  Permission: ${text.substring(0, 100)}`);
        }
      } else if (status !== 404) {
        console.log(`   ⚠️  ${status}: ${text.substring(0, 150)}`);
      }
    } catch (error: any) {
      console.log(`   ❌ Error: ${error.message}`);
    }
  }

  // Also test x402/pay endpoint
  const agents = await prisma.agent.findMany();
  if (agents.length >= 2) {
    console.log(`\n\n🔍 Testing /api/x402/pay endpoint...\n`);
    
    for (const method of authMethods) {
      try {
        console.log(`\n🔑 ${method.name}`);
        console.log(`   POST ${paymentEndpoint}`);
        
        const response = await fetch(paymentEndpoint, {
          method: 'POST',
          headers: method.headers,
          body: JSON.stringify({
            from: agents[0].id,
            to: agents[1].id,
            amount: 1.00,
            currency: 'USDC',
            network: 'base',
          }),
        });

        const status = response.status;
        const text = await response.text();
        
        if (status === 200 || status === 201) {
          console.log(`   ✅✅✅ SUCCESS! ${method.name} works for payments! ✅✅✅\n`);
          try {
            const data = JSON.parse(text);
            console.log(`   Response:`, JSON.stringify(data, null, 2).substring(0, 400));
          } catch {
            console.log(`   Response: ${text.substring(0, 300)}`);
          }
        } else if (status === 401) {
          try {
            const data = JSON.parse(text);
            console.log(`   ⚠️  Auth: ${data.error || data.message || 'Invalid'}`);
          } catch {
            // Not JSON
          }
        } else if (status !== 404) {
          console.log(`   Status: ${status}`);
        }
      } catch (error: any) {
        console.log(`   ❌ Error: ${error.message}`);
      }
    }
  }

  await prisma.$disconnect();
}

testClientCredentials().catch(console.error);

