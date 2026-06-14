const { Client } = require('pg');

async function check() {
  const connectionString = 'postgresql://postgres.lnluuuvnrnukysfuovsu:ena.b9nBG%258Y%24%40S@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require';
  const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } });
  try {
    await client.connect();
    console.log('Success 1!');
    await client.end();
  } catch (err) {
    console.log('Error 1:', err.message);
  }
}

check();
