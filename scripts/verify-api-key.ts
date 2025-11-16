import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function verifyApiKey() {
  console.log('🔍 Verifying API Key Setup...\n');

  // Check environment variables
  const globalKey = process.env.LOCUS_API_KEY;
  if (globalKey) {
    console.log('✅ Found global LOCUS_API_KEY in .env');
    console.log(`   Key: ${globalKey.substring(0, 15)}...${globalKey.substring(globalKey.length - 4)}\n`);
  }

  // Check agents
  const agents = await prisma.agent.findMany();
  console.log(`📋 Found ${agents.length} agents in database\n`);

  // Check for agent-specific keys
  let agentsWithKeys = 0;
  for (const agent of agents) {
    const envKeyName = `LOCUS_AGENT_${agent.id.toUpperCase().replace(/-/g, '_')}_KEY`;
    const envKey = process.env[envKeyName];
    const dbKey = agent.locusApiKey;

    if (dbKey || envKey) {
      agentsWithKeys++;
      console.log(`✅ ${agent.name} (${agent.id.substring(0, 8)}...)`);
      if (dbKey) {
        console.log(`   Database key: ${dbKey.substring(0, 15)}...${dbKey.substring(dbKey.length - 4)}`);
      }
      if (envKey) {
        console.log(`   Env key: ${envKey.substring(0, 15)}...${envKey.substring(envKey.length - 4)}`);
      }
      console.log('');
    }
  }

  if (agentsWithKeys === 0 && !globalKey) {
    console.log('❌ No API keys found!\n');
    console.log('To add a key:');
    console.log('1. Add to .env: LOCUS_API_KEY="your_key_here"');
    console.log('2. Or run: npm run locus:setup\n');
  } else {
    console.log(`\n✅ Found ${agentsWithKeys} agent(s) with API keys`);
    console.log('\n🧪 Testing API connection...\n');
    
    // Test the first key we find
    const testKey = globalKey || agents.find(a => a.locusApiKey)?.locusApiKey || 
                    Object.values(process.env).find(v => v?.startsWith('locus_'));
    
    if (testKey) {
      console.log(`Testing with key: ${testKey.substring(0, 15)}...${testKey.substring(testKey.length - 4)}\n`);
      
      try {
        const response = await fetch('https://api.paywithlocus.com/api/agents', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${testKey}`,
            'Content-Type': 'application/json',
          },
        });

        const status = response.status;
        const text = await response.text();
        
        console.log(`Status: ${status}`);
        
        if (status === 200) {
          console.log('✅ SUCCESS! API key is working!\n');
          try {
            const data = JSON.parse(text);
            console.log('Response:', JSON.stringify(data, null, 2));
          } catch {
            console.log('Response:', text.substring(0, 200));
          }
        } else if (status === 401) {
          console.log('⚠️  Authentication failed (401)\n');
          console.log('Possible issues:');
          console.log('1. API key might be expired or invalid');
          console.log('2. Key might need activation in Locus dashboard');
          console.log('3. Dev key might need to be upgraded to production key');
          console.log('\nResponse:', text.substring(0, 200));
        } else {
          console.log(`⚠️  Unexpected status: ${status}\n`);
          console.log('Response:', text.substring(0, 200));
        }
      } catch (error: any) {
        console.log(`❌ Error: ${error.message}\n`);
      }
    }
  }

  await prisma.$disconnect();
}

verifyApiKey().catch(console.error);

