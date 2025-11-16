// Pause transactions for demo purposes
import { pauseTransactions, resumeTransactions, getPauseStatus } from '../src/lib/pause-control';

const command = process.argv[2];

if (command === 'on' || command === 'pause') {
  pauseTransactions();
  console.log('\n✅ Transactions are now PAUSED');
  console.log('   No new transactions will be created.');
  console.log('   Run: npm run pause:off to resume\n');
} else if (command === 'off' || command === 'resume') {
  resumeTransactions();
  console.log('\n✅ Transactions are now RESUMED');
  console.log('   Transactions will proceed normally.\n');
} else if (command === 'status' || !command) {
  const status = getPauseStatus();
  console.log('\n📊 Transaction Status:');
  console.log(`   Status: ${status.paused ? '⏸️  PAUSED' : '▶️  ACTIVE'}`);
  console.log(`   Reason: ${status.reason}\n`);
  
  if (!status.paused) {
    console.log('To pause: npm run pause:on');
  } else {
    console.log('To resume: npm run pause:off');
  }
  console.log('');
} else {
  console.log('Usage:');
  console.log('  npm run pause:on   - Pause transactions');
  console.log('  npm run pause:off  - Resume transactions');
  console.log('  npm run pause      - Check status');
}

