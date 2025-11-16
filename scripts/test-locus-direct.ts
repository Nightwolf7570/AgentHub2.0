import { LocusAPI } from '../src/lib/locus';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testDirect() {
  const agents = await prisma.agent.findMany();
  const agent = agents.find(a => a.name === 'AlphaBot');
  
  if (!agent?.locusApiKey) {
    console.log('AlphaBot key not found');
    await prisma.$disconnect();
    return;
  }

  const key = agent.locusApiKey;
  console.log('Testing Locus API directly...\n');
  console.log(`Using key: ${key.substring(0, 15)}...${key.substring(key.length - 4)}\n`);

  // Try different variations
  const tests = [
    { url: 'https://api.paywithlocus.com/api/agents', method: 'GET', auth: `Bearer ${key}` },
    { url: 'https://api.paywithlocus.com/api/agents', method: 'GET', auth: key },
    { url: 'https://api.paywithlocus.com/api/me', method: 'GET', auth: `Bearer ${key}` },
    { url: 'https://api.paywithlocus.com/api/v1/agents', method: 'GET', auth: `Bearer ${key}` },
  ];

  for (const test of tests) {
    try {
      console.log(`Testing: ${test.method} ${test.url}`);
      const response = await fetch(test.url, {
        method: test.method,
        headers: {
          'Authorization': test.auth,
          'Content-Type': 'application/json',
        },
      });

      const status = response.status;
      const text = await response.text();
      
      console.log(`  Status: ${status}`);
      
      if (status === 200 || status === 201) {
        console.log(`  ✅ SUCCESS!`);
        try {
          const data = JSON.parse(text);
          console.log(`  Response:`, JSON.stringify(data, null, 2));
        } catch {
          console.log(`  Response: ${text.substring(0, 200)}`);
        }
      } else {
        console.log(`  Response: ${text.substring(0, 150)}`);
      }
      console.log('');
    } catch (error: any) {
      console.log(`  ❌ Error: ${error.message}\n`);
    }
  }

  await prisma.$disconnect();
}

testDirect().catch(console.error);
