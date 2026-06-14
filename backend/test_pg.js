const { Client } = require('pg');

async function check() {
  const connectionString = 'postgresql://postgres.lnluuuvnrnukysfuovsu:%2AAgilesh%402008@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres';
  const client = new Client({ connectionString });
  try {
    await client.connect();
    console.log('Success with encoded!');
    await client.end();
  } catch (err) {
    console.log('Error encoded:', err.message);
  }

  const connectionString2 = 'postgresql://postgres.lnluuuvnrnukysfuovsu:*Agilesh@2008@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres';
  const client2 = new Client({ connectionString: connectionString2 });
  try {
    await client2.connect();
    console.log('Success with unencoded!');
    await client2.end();
  } catch (err) {
    console.log('Error unencoded:', err.message);
  }
}

check();
