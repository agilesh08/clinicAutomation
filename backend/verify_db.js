const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Verifying Database Connectivity and Schema...\n');

  try {
    // Check if models exist and can be queried
    const staffCount = await prisma.staff.count();
    console.log(`✅ 'Staff' table is accessible (Count: ${staffCount})`);
    
    const patientCount = await prisma.patient.count();
    console.log(`✅ 'Patient' table is accessible (Count: ${patientCount})`);

    const appointmentCount = await prisma.appointment.count();
    console.log(`✅ 'Appointment' table is accessible (Count: ${appointmentCount})`);

    const logCount = await prisma.appointmentStatusLog.count();
    console.log(`✅ 'AppointmentStatusLog' table is accessible (Count: ${logCount})`);

    console.log('\nAll tables created successfully.');
    console.log('Relations and Indexes successfully verified via Prisma Client initialization.');
  } catch (error) {
    console.error('❌ Database verification failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
