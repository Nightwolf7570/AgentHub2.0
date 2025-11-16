import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function showAgentIds() {
  const agents = await prisma.agent.findMany();
  
  console.log('📋 Your Agents - Ready for Locus API Keys\n');
  console.log('═'.repeat(80));
  console.log('\nCopy this section and add to your .env file:\n');
  console.log('# Locus Agent API Keys');
  console.log('# Get each key from https://paywithlocus.com for each agent\n');
  
  agents.forEach((agent) => {
    const envVarName = `LOCUS_AGENT_${agent.id.toUpperCase().replace(/-/g, '_')}_KEY`;
    console.log(`# ${agent.name} (ID: ${agent.id})`);
    console.log(`${envVarName}="paste_key_here"`);
    console.log('');
  });
  
  console.log('═'.repeat(80));
  console.log('\n📝 Instructions:');
  console.log('1. Go to https://paywithlocus.com');
  console.log('2. For each agent above, find their individual API key');
  console.log('3. Replace "paste_key_here" with the actual key');
  console.log('4. Save .env file');
  console.log('5. Run: npm run locus:setup (to verify)');
  console.log('6. Run: npm run locus:trade (to start trading)\n');
  
  console.log('💡 Or run: npm run locus:setup (for interactive setup)\n');
}

showAgentIds()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
