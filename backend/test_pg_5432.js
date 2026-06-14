const { Client } = require('pg');

async function check() {
  const connectionString = 'postgresql://postgres.lnluuuvnrnukysfuovsu:%2AAgilesh%402008@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres';
  const client = new Client({ connectionString });
  try {
    await client.connect();
    console.log('Success with 5432!');
    await client.end();
  } catch (err) {
    console.log('Error 5432:', err.message);
  }
}

check();
