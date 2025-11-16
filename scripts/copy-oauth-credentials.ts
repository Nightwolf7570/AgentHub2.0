import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

async function copyOAuthCredentials() {
  console.log('📋 Copying OAuth Credentials from New Project...\n');

  const newProjectEnv = join(process.env.HOME || '', 'agenthub', '.env');
  const currentProjectEnv = join(process.cwd(), '.env');

  if (!existsSync(newProjectEnv)) {
    console.log(`❌ New project .env not found at: ${newProjectEnv}\n`);
    console.log('Please manually add to .env:');
    console.log('LOCUS_CLIENT_ID="your_client_id"');
    console.log('LOCUS_CLIENT_SECRET="your_client_secret"\n');
    return;
  }

  console.log(`Reading from: ${newProjectEnv}\n`);

  try {
    const newEnv = readFileSync(newProjectEnv, 'utf-8');
    const currentEnv = existsSync(currentProjectEnv) 
      ? readFileSync(currentProjectEnv, 'utf-8') 
      : '';

    // Extract LOCUS_CLIENT_ID and LOCUS_CLIENT_SECRET
    const clientIdMatch = newEnv.match(/LOCUS_CLIENT_ID=(.+)/);
    const clientSecretMatch = newEnv.match(/LOCUS_CLIENT_SECRET=(.+)/);

    if (!clientIdMatch || !clientSecretMatch) {
      console.log('❌ Could not find LOCUS_CLIENT_ID or LOCUS_CLIENT_SECRET in new project\n');
      return;
    }

    const clientId = clientIdMatch[1].replace(/^["']|["']$/g, '');
    const clientSecret = clientSecretMatch[1].replace(/^["']|["']$/g, '');

    console.log(`✅ Found credentials:`);
    console.log(`   Client ID: ${clientId.substring(0, 15)}...`);
    console.log(`   Client Secret: ${clientSecret.substring(0, 10)}...\n`);

    // Check if already in current .env
    if (currentEnv.includes('LOCUS_CLIENT_ID') && currentEnv.includes('LOCUS_CLIENT_SECRET')) {
      console.log('⚠️  OAuth credentials already exist in .env\n');
      console.log('Current .env already has LOCUS_CLIENT_ID and LOCUS_CLIENT_SECRET');
      console.log('Skipping copy to avoid overwriting.\n');
      return;
    }

    // Append to current .env
    const newLines = [
      '',
      '# Locus OAuth Client Credentials',
      `LOCUS_CLIENT_ID=${clientIdMatch[1]}`,
      `LOCUS_CLIENT_SECRET=${clientSecretMatch[1]}`,
    ];

    writeFileSync(currentProjectEnv, currentEnv + '\n' + newLines.join('\n') + '\n', 'utf-8');

    console.log('✅ Successfully added OAuth credentials to .env!\n');
    console.log('You can now test with: npm run test:oauth\n');

  } catch (error: any) {
    console.log(`❌ Error: ${error.message}\n`);
  }
}

copyOAuthCredentials().catch(console.error);

