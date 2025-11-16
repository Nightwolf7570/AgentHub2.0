import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CONFIGURE THIS: How do you run the Locus CLI?
const LOCUS_CLI_COMMAND = process.env.LOCUS_CLI_COMMAND || 'locus';

async function useLocusCLI() {
  console.log(`🔧 Using Locus CLI: ${LOCUS_CLI_COMMAND}\n`);
  console.log('💡 To change the command, set: LOCUS_CLI_COMMAND="your_command"\n');

  // Test if CLI is available
  try {
    const version = execSync(`${LOCUS_CLI_COMMAND} --version 2>&1 || ${LOCUS_CLI_COMMAND} --help 2>&1`, {
      encoding: 'utf-8',
      timeout: 3000,
    });
    console.log('✅ CLI is available!\n');
    console.log(version.substring(0, 200));
    console.log('\n');
  } catch (error: any) {
    console.log(`❌ CLI not found: ${error.message}\n`);
    console.log('Please set LOCUS_CLI_COMMAND to the correct command\n');
    await prisma.$disconnect();
    return;
  }

  // Get agent info
  const agent = await prisma.agent.findFirst({
    where: { name: 'AlphaBot' },
  });

  if (!agent) {
    console.log('❌ AlphaBot not found');
    await prisma.$disconnect();
    return;
  }

  console.log(`🤖 Testing with agent: ${agent.name}\n`);

  // Try common CLI commands
  const commands = [
    { cmd: `${LOCUS_CLI_COMMAND} auth status`, desc: 'Check authentication' },
    { cmd: `${LOCUS_CLI_COMMAND} agents list`, desc: 'List agents' },
    { cmd: `${LOCUS_CLI_COMMAND} agents get ${agent.id}`, desc: 'Get agent info' },
    { cmd: `${LOCUS_CLI_COMMAND} balance`, desc: 'Check balance' },
    { cmd: `${LOCUS_CLI_COMMAND} me`, desc: 'Get user info' },
  ];

  for (const { cmd, desc } of commands) {
    try {
      console.log(`Testing: ${desc}...`);
      const result = execSync(cmd, {
        encoding: 'utf-8',
        timeout: 5000,
        stdio: 'pipe',
      });
      console.log(`  ✅ Success!\n`);
      console.log(`  ${result.substring(0, 400)}\n`);
    } catch (error: any) {
      const output = error.stdout?.toString() || error.stderr?.toString() || error.message;
      console.log(`  ⚠️  ${output.substring(0, 200)}\n`);
    }
  }

  await prisma.$disconnect();
}

useLocusCLI().catch(console.error);

