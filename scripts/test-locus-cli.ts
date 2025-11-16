import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testLocusCLI() {
  console.log('🔧 Testing Locus CLI Integration...\n');

  // Try different CLI command names
  const possibleCommands = [
    'locus',
    'locus-cli',
    'npx @locus/cli',
    'npx locus-cli',
    'npx @paywithlocus/cli',
  ];

  let cliCommand = '';
  let cliFound = false;

  console.log('🔍 Looking for Locus CLI...\n');

  for (const cmd of possibleCommands) {
    try {
      // Try to get version or help
      const result = execSync(`${cmd} --version 2>&1 || ${cmd} --help 2>&1 || echo "not found"`, {
        encoding: 'utf-8',
        timeout: 2000,
      });

      if (!result.includes('not found') && !result.includes('command not found')) {
        cliCommand = cmd;
        cliFound = true;
        console.log(`✅ Found CLI: ${cmd}\n`);
        console.log(`Output: ${result.substring(0, 200)}\n`);
        break;
      }
    } catch (error) {
      // Command not found, continue
      continue;
    }
  }

  if (!cliFound) {
    console.log('❌ Locus CLI not found in standard locations\n');
    console.log('💡 Please tell me how you access the Locus CLI:');
    console.log('   - What command do you use? (e.g., "locus", "locus-cli")');
    console.log('   - Is it installed globally or locally?');
    console.log('   - What package manager did you use?\n');
    console.log('📝 Once I know the command, I can:');
    console.log('   1. Test authentication');
    console.log('   2. Get agent information');
    console.log('   3. Test payments');
    console.log('   4. Integrate it into the codebase\n');
    
    await prisma.$disconnect();
    return;
  }

  // Test CLI commands
  console.log('🧪 Testing CLI commands...\n');

  const testCommands = [
    { cmd: `${cliCommand} --version`, desc: 'Get version' },
    { cmd: `${cliCommand} --help`, desc: 'Get help' },
    { cmd: `${cliCommand} auth status`, desc: 'Check auth status' },
    { cmd: `${cliCommand} agents list`, desc: 'List agents' },
    { cmd: `${cliCommand} balance`, desc: 'Check balance' },
    { cmd: `${cliCommand} me`, desc: 'Get user info' },
  ];

  for (const test of testCommands) {
    try {
      console.log(`Testing: ${test.desc}...`);
      const result = execSync(test.cmd, {
        encoding: 'utf-8',
        timeout: 5000,
        stdio: 'pipe',
      });
      console.log(`  ✅ Success!\n`);
      console.log(`  Output: ${result.substring(0, 300)}\n`);
    } catch (error: any) {
      const errorMsg = error.message || error.toString();
      if (errorMsg.includes('command not found')) {
        console.log(`  ⚠️  Command not available\n`);
      } else {
        console.log(`  ⚠️  ${errorMsg.substring(0, 150)}\n`);
      }
    }
  }

  // Get agent info from database
  console.log('\n📋 Your Agents:\n');
  const agents = await prisma.agent.findMany();
  for (const agent of agents) {
    console.log(`  - ${agent.name} (${agent.id.substring(0, 8)}...)`);
    if (agent.locusApiKey) {
      console.log(`    Key: ${agent.locusApiKey.substring(0, 15)}...`);
    }
  }
  console.log('');

  console.log('💡 Next Steps:');
  console.log('1. If CLI is working, we can use it instead of direct API calls');
  console.log('2. CLI might handle authentication better');
  console.log('3. We can update the integration to use CLI commands\n');

  await prisma.$disconnect();
}

testLocusCLI().catch(console.error);

