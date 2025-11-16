import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updateOldAgents() {
  console.log('🔄 Updating old agent names to realistic ones...\n');

  try {
    // Map old names to new realistic names
    const updates = [
      { oldName: 'AlphaBot', newName: 'ResearchAssistant', purpose: 'Helps with research tasks and needs tools to summarize and analyze information' },
      { oldName: 'BetaAI', newName: 'DocumentProcessor', purpose: 'Processes documents and needs tools to extract and summarize content' },
      { oldName: 'GammaAgent', newName: 'QualityAssurance', purpose: 'Ensures quality and needs tools to analyze and review content' },
      { oldName: 'DeltaMind', newName: 'DataProcessor', purpose: 'Processes data and needs tools to analyze and summarize information' },
      { oldName: 'EpsilonCore', newName: 'TechnicalWriter', purpose: 'Creates technical documentation and needs tools to explain and summarize' },
    ];

    for (const update of updates) {
      const agent = await prisma.agent.findFirst({
        where: { name: update.oldName },
      });

      if (agent) {
        await prisma.agent.update({
          where: { id: agent.id },
          data: { name: update.newName },
        });
        console.log(`✅ ${update.oldName} → ${update.newName}`);
        console.log(`   Purpose: ${update.purpose}`);
      } else {
        console.log(`⏭️  ${update.oldName} not found (may already be updated)`);
      }
    }

    console.log('\n✅ All agents updated!');
  } catch (error) {
    console.error('❌ Error updating agents:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateOldAgents();

