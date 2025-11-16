import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function test() {
  const agents = await prisma.agent.findMany({ where: { locusApiKey: { not: null } } });
  if (agents.length === 0) {
    console.log('No agents');
    await prisma.$disconnect();
    return;
  }

  const agent = agents[0];
  const key = agent.locusApiKey!;
  
  console.log(`Testing payment with ${agent.name}...\n`);
  
  // Try the most likely payment endpoint
  const url = 'https://api.paywithlocus.com/api/payments';
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: agent.id,
        to: agents[1]?.id || 'test',
        amount: 1.00,
        currency: 'USDC',
      }),
    });

    const status = response.status;
    const text = await response.text();
    
    console.log(`Status: ${status}`);
    console.log(`Response: ${text}\n`);
    
    if (status === 200 || status === 201) {
      console.log('✅ Payment endpoint works!');
    } else {
      console.log(`⚠️  ${status} - ${text.substring(0, 100)}`);
    }
  } catch (error: any) {
    console.log(`Error: ${error.message}`);
  }

  await prisma.$disconnect();
}

test().catch(console.error);
