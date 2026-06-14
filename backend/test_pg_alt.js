const { Client } = require('pg');

async function check() {
  const connectionString = 'postgresql://postgres.lnluuuvnrnukysfuovsu:Agilesh%402008@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres';
  const client = new Client({ connectionString });
  try {
    await client.connect();
    console.log('Success with Agilesh@2008!');
    await client.end();
  } catch (err) {
    console.log('Error:', err.message);
  }
}

check();
