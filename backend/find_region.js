const { Client } = require('pg');

const regions = [
  'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
  'ap-east-1', 'ap-south-1', 'ap-northeast-2', 'ap-southeast-1',
  'ap-southeast-2', 'ap-northeast-1', 'ca-central-1', 'eu-central-1',
  'eu-west-1', 'eu-west-2', 'eu-west-3', 'sa-east-1'
];

async function checkRegion(region) {
  const connectionString = `postgresql://postgres.lnluuuvnrnukysfuovsu:%2AAgilesh%402008@aws-0-${region}.pooler.supabase.com:5432/postgres`;
  const client = new Client({ connectionString });
  try {
    await client.connect();
    console.log(`[SUCCESS] Region found: ${region}`);
    await client.end();
    return true;
  } catch (err) {
    if (!err.message.includes('not found')) {
      console.log(`[${region}] Error: ${err.message}`);
    }
    return false;
  }
}

async function main() {
  for (const region of regions) {
    // console.log(`Checking ${region}...`);
    const found = await checkRegion(region);
    if (found) process.exit(0);
  }
  console.log("Could not find region.");
}

main();
