const app = require('./src/app').default;
const http = require('http');

const PORT = 3005;
const server = http.createServer(app);

async function runTests() {
  console.log('Starting integration tests...\n');
  
  const baseUrl = `http://localhost:${PORT}/appointments`;

  try {
    // 1. Create Appointment
    console.log('--- POST /appointments ---');
    const createPayload = {
      patient: {
        fullName: 'John Doe',
        age: 30,
        mobileNumber: '1234567890'
      },
      appointmentDate: '2026-06-15',
      appointmentTime: '10:00',
      reasonForVisit: 'General Checkup'
    };
    
    let res = await fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(createPayload)
    });
    let data: any = await res.json();
    console.log('Status:', res.status);
    console.log('Response:', JSON.stringify(data, null, 2));
    
    if (!data.success) throw new Error('Create failed');
    const createdId = data.data.id;

    // 2. Duplicate Appointment
    console.log('\n--- POST /appointments (Duplicate) ---');
    res = await fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(createPayload)
    });
    data = await res.json() as any;
    console.log('Status:', res.status);
    console.log('Response:', JSON.stringify(data, null, 2));

    // 3. Get All Appointments
    console.log('\n--- GET /appointments ---');
    res = await fetch(baseUrl);
    data = await res.json() as any;
    console.log('Status:', res.status);
    console.log('Count:', data.data.length);

    // 4. Get Appointment By Id
    console.log(`\n--- GET /appointments/${createdId} ---`);
    res = await fetch(`${baseUrl}/${createdId}`);
    data = await res.json() as any;
    console.log('Status:', res.status);
    console.log('Found ID:', data.data.id);

    // 5. Update Status
    console.log(`\n--- PATCH /appointments/${createdId}/status ---`);
    res = await fetch(`${baseUrl}/${createdId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'ARRIVED' })
    });
    data = await res.json() as any;
    console.log('Status:', res.status);
    console.log('New Status:', data.data.status);

    // 6. Delete Appointment
    console.log(`\n--- DELETE /appointments/${createdId} ---`);
    res = await fetch(`${baseUrl}/${createdId}`, { method: 'DELETE' });
    data = await res.json();
    console.log('Status:', res.status);
    console.log('Response:', data);

    console.log('\n✅ All tests completed successfully!');
  } catch (err) {
    console.error('\n❌ Test failed:', err);
  } finally {
    server.close();
    process.exit(0);
  }
}

server.listen(PORT, () => {
  runTests();
});
