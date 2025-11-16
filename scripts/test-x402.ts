import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testX402() {
  console.log('🔍 Testing Locus x402 Payment Protocol...\n');

  const agents = await prisma.agent.findMany({
    where: { locusApiKey: { not: null } },
  });

  if (agents.length < 2) {
    console.log('Need at least 2 agents with keys');
    await prisma.$disconnect();
    return;
  }

  const buyer = agents[0];
  const seller = agents[1];
  
  console.log(`Buyer: ${buyer.name} (${buyer.locusApiKey!.substring(0, 15)}...)`);
  console.log(`Seller: ${seller.name} (${seller.locusApiKey!.substring(0, 15)}...)\n`);

  // Test x402 payment protocol
  // x402 is HTTP 402 Payment Required - it might work via specific headers
  
  const x402Endpoints = [
    'https://api.paywithlocus.com/api/x402/pay',
    'https://api.paywithlocus.com/x402/pay',
    'https://api.paywithlocus.com/api/pay',
    'https://api.paywithlocus.com/pay',
  ];

  for (const url of x402Endpoints) {
    try {
      console.log(`Testing: POST ${url}`);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${buyer.locusApiKey}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-Payment-Required': 'true', // x402 protocol
        },
        body: JSON.stringify({
          from: buyer.id,
          to: seller.id,
          amount: 1.00,
          currency: 'USDC',
          network: 'base',
        }),
      });

      const status = response.status;
      const text = await response.text();
      
      console.log(`  Status: ${status}`);
      
      if (status === 200 || status === 201 || status === 402) {
        console.log(`  ✅ Response received (${status})`);
        try {
          const data = JSON.parse(text);
          console.log(`  Response:`, JSON.stringify(data, null, 2).substring(0, 300));
        } catch {
          console.log(`  Response: ${text.substring(0, 200)}`);
        }
        console.log(`\n  🎯 Working endpoint: ${url}\n`);
      } else {
        console.log(`  Response: ${text.substring(0, 150)}\n`);
      }
    } catch (error: any) {
      console.log(`  ❌ Error: ${error.message}\n`);
    }
  }

  await prisma.$disconnect();
}

testX402().catch(console.error);

