import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testOAuthToken() {
  console.log('🔐 Testing OAuth Token Exchange...\n');

  const clientId = '31uc37596dbu5rark8q8o85u0o';
  const clientSecret = '1e7sol58dcm9badkuutag25vi4d18nuhnm43o392or19naodo3mk';

  console.log(`Client ID: ${clientId}`);
  console.log(`Client Secret: ${clientSecret.substring(0, 10)}...\n`);

  // Try different OAuth token endpoints
  const tokenEndpoints = [
    'https://api.paywithlocus.com/api/oauth/token',
    'https://api.paywithlocus.com/oauth/token',
    'https://api.paywithlocus.com/api/v1/oauth/token',
    'https://api.paywithlocus.com/api/auth/token',
    'https://api.paywithlocus.com/api/token',
    'https://paywithlocus.com/oauth/token',
  ];

  for (const endpoint of tokenEndpoints) {
    try {
      console.log(`\n🔑 Testing: POST ${endpoint}`);
      
      // Try OAuth 2.0 client credentials flow
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json',
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: clientId,
          client_secret: clientSecret,
        }),
      });

      const status = response.status;
      const text = await response.text();
      
      console.log(`   Status: ${status}`);
      
      if (status === 200 || status === 201) {
        console.log(`   ✅✅✅ SUCCESS! Got access token! ✅✅✅\n`);
        try {
          const data = JSON.parse(text);
          console.log(`   Token Response:`, JSON.stringify(data, null, 2));
          
          // If we got a token, test it
          if (data.access_token) {
            console.log(`\n   🧪 Testing access token on /api/agents...`);
            const testResponse = await fetch('https://api.paywithlocus.com/api/agents', {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${data.access_token}`,
                'Content-Type': 'application/json',
              },
            });
            
            const testStatus = testResponse.status;
            const testText = await testResponse.text();
            console.log(`   Status: ${testStatus}`);
            if (testStatus === 200) {
              console.log(`   ✅✅✅ Access token works! ✅✅✅`);
              try {
                const testData = JSON.parse(testText);
                console.log(`   Response:`, JSON.stringify(testData, null, 2).substring(0, 300));
              } catch {
                console.log(`   Response: ${testText.substring(0, 200)}`);
              }
            } else {
              console.log(`   Response: ${testText.substring(0, 150)}`);
            }
          }
        } catch {
          console.log(`   Response: ${text.substring(0, 200)}`);
        }
        break; // Stop if we found a working endpoint
      } else if (status === 400 || status === 401) {
        try {
          const data = JSON.parse(text);
          console.log(`   ⚠️  ${status}: ${data.error || data.message || 'Auth error'}`);
        } catch {
          console.log(`   ⚠️  ${status}: ${text.substring(0, 150)}`);
        }
      } else if (status !== 404) {
        console.log(`   ⚠️  ${status}: ${text.substring(0, 150)}`);
      } else {
        console.log(`   ❌ 404 - Not found`);
      }
    } catch (error: any) {
      console.log(`   ❌ Error: ${error.message}`);
    }
  }

  // Also try Basic Auth
  console.log(`\n\n🔑 Testing Basic Auth with Client ID/Secret...\n`);
  
  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  
  for (const endpoint of tokenEndpoints) {
    try {
      console.log(`\n🔑 Testing Basic Auth: POST ${endpoint}`);
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${basicAuth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json',
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
        }),
      });

      const status = response.status;
      const text = await response.text();
      
      if (status === 200 || status === 201) {
        console.log(`   ✅✅✅ SUCCESS with Basic Auth! ✅✅✅\n`);
        try {
          const data = JSON.parse(text);
          console.log(`   Token:`, JSON.stringify(data, null, 2));
        } catch {
          console.log(`   Response: ${text.substring(0, 200)}`);
        }
        break;
      } else if (status !== 404) {
        console.log(`   Status: ${status} - ${text.substring(0, 100)}`);
      }
    } catch (error: any) {
      console.log(`   Error: ${error.message}`);
    }
  }

  await prisma.$disconnect();
}

testOAuthToken().catch(console.error);

