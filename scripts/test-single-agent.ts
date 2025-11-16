import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testSingleAgent() {
  console.log('🤖 Testing Single Agent (AlphaBot)...\n');

  const agent = await prisma.agent.findFirst({
    where: { name: 'AlphaBot' },
  });

  if (!agent) {
    console.log('❌ AlphaBot not found in database');
    await prisma.$disconnect();
    return;
  }

  const key = agent.locusApiKey || process.env.LOCUS_API_KEY;
  
  if (!key) {
    console.log('❌ No API key found for AlphaBot');
    console.log('\nTo add a key:');
    console.log('1. Add to .env: LOCUS_API_KEY="your_key_here"');
    console.log('2. Or add: LOCUS_AGENT_CMI0MIQRB0000XJSZ3BCSPDZT_KEY="your_key_here"');
    await prisma.$disconnect();
    return;
  }

  console.log(`Agent: ${agent.name}`);
  console.log(`ID: ${agent.id}`);
  console.log(`Key: ${key.substring(0, 15)}...${key.substring(key.length - 4)}\n`);

  // Test different endpoints
  const endpoints = [
    'https://api.paywithlocus.com/api/agents',
    'https://api.paywithlocus.com/api/me',
    'https://api.paywithlocus.com/api/v1/agents',
    'https://api.paywithlocus.com/api/balance',
  ];

  console.log('🧪 Testing endpoints...\n');

  for (const endpoint of endpoints) {
    try {
      console.log(`Testing: ${endpoint}`);
      const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
      });

      const status = response.status;
      const text = await response.text();
      
      if (status === 200) {
        console.log(`  ✅ SUCCESS! (${status})\n`);
        try {
          const data = JSON.parse(text);
          console.log('  Response:', JSON.stringify(data, null, 2));
        } catch {
          console.log('  Response:', text.substring(0, 200));
        }
        console.log('');
        break; // Found working endpoint
      } else if (status === 401) {
        console.log(`  ⚠️  Auth failed (401): ${text.substring(0, 100)}\n`);
      } else {
        console.log(`  ⚠️  Status ${status}: ${text.substring(0, 100)}\n`);
      }
    } catch (error: any) {
      console.log(`  ❌ Error: ${error.message}\n`);
    }
  }

  console.log('\n💡 If you see 401 errors:');
  console.log('1. Check Locus dashboard: https://paywithlocus.com');
  console.log('2. Verify the API key is active');
  console.log('3. Dev keys might need to be upgraded to production');
  console.log('4. Contact Locus support if key should be valid\n');

  await prisma.$disconnect();
}

testSingleAgent().catch(console.error);

