import { PrismaClient } from '@prisma/client';
import { LocusAPI } from '../src/lib/locus';

const prisma = new PrismaClient();

async function testPaymentEndpoints() {
  console.log('💰 Testing Locus Payment Endpoints...\n');

  const agents = await prisma.agent.findMany({
    where: { locusApiKey: { not: null } },
  });

  if (agents.length === 0) {
    console.log('❌ No agents with API keys found');
    await prisma.$disconnect();
    return;
  }

  const agent = agents[0]; // Use first agent with key
  const locusAPI = LocusAPI.forAgent(agent.locusApiKey!);

  console.log(`Using API key from: ${agent.name}`);
  console.log(`Key: ${agent.locusApiKey!.substring(0, 15)}...${agent.locusApiKey!.substring(agent.locusApiKey!.length - 4)}\n`);

  // Test different payment-related endpoints
  const paymentEndpoints = [
    '/payments',
    '/v1/payments',
    '/api/payments',
    '/payments/create',
    '/send',
    '/transfer',
    '/v1/transfer',
    '/api/transfer',
  ];

  const baseUrls = [
    'https://api.paywithlocus.com',
    'https://api.paywithlocus.com/api',
  ];

  console.log('Testing Payment Endpoints:\n');
  console.log('═'.repeat(70));

  for (const baseUrl of baseUrls) {
    for (const endpoint of paymentEndpoints) {
      const url = `${baseUrl}${endpoint}`;
      
      try {
        // Test GET first
        console.log(`\nGET ${url}`);
        const getResponse = await fetch(url, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${agent.locusApiKey}`,
            'Content-Type': 'application/json',
          },
        });

        const getStatus = getResponse.status;
        const getText = await getResponse.text();
        
        if (getStatus === 200 || getStatus === 201) {
          console.log(`  ✅ SUCCESS (${getStatus})`);
          try {
            const data = JSON.parse(getText);
            console.log(`  Response:`, JSON.stringify(data, null, 2).substring(0, 300));
          } catch {
            console.log(`  Response: ${getText.substring(0, 200)}`);
          }
          console.log(`\n  🎯 Working endpoint: GET ${url}\n`);
        } else if (getStatus === 401) {
          console.log(`  ⚠️  Auth required (${getStatus})`);
          try {
            const data = JSON.parse(getText);
            console.log(`  Error: ${data.error || getText.substring(0, 100)}`);
          } catch {
            // Not JSON, that's fine
          }
        } else if (getStatus !== 404) {
          console.log(`  ⚠️  ${getStatus}`);
          if (getText.length < 150) {
            console.log(`  Response: ${getText}`);
          }
        }

        // Test POST for payment creation
        console.log(`POST ${url} (payment test)`);
        const postResponse = await fetch(url, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${agent.locusApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            to: agents[1]?.id || 'test-recipient',
            amount: 1.00,
            currency: 'USDC',
            description: 'Test payment',
          }),
        });

        const postStatus = postResponse.status;
        const postText = await postResponse.text();
        
        if (postStatus === 200 || postStatus === 201) {
          console.log(`  ✅ SUCCESS (${postStatus})`);
          try {
            const data = JSON.parse(postText);
            console.log(`  Response:`, JSON.stringify(data, null, 2).substring(0, 300));
            console.log(`\n  🎯 Working payment endpoint: POST ${url}\n`);
          } catch {
            console.log(`  Response: ${postText.substring(0, 200)}`);
          }
        } else if (postStatus === 401) {
          console.log(`  ⚠️  Auth issue (${postStatus})`);
        } else if (postStatus !== 404 && postStatus !== 405) {
          console.log(`  ⚠️  ${postStatus}`);
          try {
            const data = JSON.parse(postText);
            if (data.error || data.message) {
              console.log(`  Error: ${data.error || data.message}`);
            }
          } catch {
            if (postText.length < 150) {
              console.log(`  Response: ${postText}`);
            }
          }
        }

      } catch (error: any) {
        console.log(`  ❌ Error: ${error.message}`);
      }
    }
  }

  console.log('\n═'.repeat(70));
  console.log('\n✅ Payment endpoint testing complete!');
  console.log('\nIf you see ✅ SUCCESS, that\'s the working payment endpoint!');
  console.log('If all return auth errors, keys may need activation in Locus dashboard.\n');

  await prisma.$disconnect();
}

testPaymentEndpoints().catch(console.error);

