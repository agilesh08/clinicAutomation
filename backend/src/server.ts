import app from './app';
import dotenv from 'dotenv';
import { startTelegramBot } from './telegram/bot';

// Load environment variables from .env file
dotenv.config();

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

import cron from 'node-cron';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const archiveExpiredSlots = async () => {
  console.log('Running slot cleanup job...');
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // start of today

    const res = await prisma.appointmentSlot.updateMany({
      where: {
        slotDate: { lt: today },
        isArchived: false
      },
      data: { isArchived: true }
    });
    console.log(`Cleanup complete. Archived ${res.count} old slots.`);
  } catch (err) {
    console.error('Error during slot cleanup:', err);
  }
};

const server = app.listen(PORT, async () => {
  console.log('\n========================================');
  console.log(`✓ Clinic Automation Backend Server`);
  console.log(`✓ Environment: ${NODE_ENV}`);
  console.log(`✓ Running on port ${PORT}`);
  console.log('========================================');
  console.log('\n[Routes Loaded]');
  console.log('✓ GET  /                    - Root API message');
  console.log('✓ GET  /health              - Health check endpoint');
  console.log('✓ POST /auth/login          - User login');
  console.log('✓ GET  /patients            - List all patients (Protected)');
  console.log('✓ GET  /appointments        - List all appointments (Protected)');
  console.log('✓ POST /appointments        - Create appointment (Protected)');
  console.log('✓ GET  /appointments/:id    - Get appointment by ID (Protected)');
  console.log('✓ PATCH /appointments/:id/status - Update appointment status (Protected)');
  console.log('✓ DELETE /appointments/:id  - Delete appointment (Protected)');
  console.log('✓ GET  /slots               - List all slots (Protected)');
  console.log('✓ POST /slots               - Create slot (Protected)');
  console.log('✓ GET  /slots/available     - List available slots (Protected)');
  console.log('✓ PATCH /slots/:id          - Update slot (Protected)');
  console.log('✓ PATCH /slots/:id/enable   - Enable slot (Protected)');
  console.log('✓ PATCH /slots/:id/disable  - Disable slot (Protected)');
  console.log('✓ DELETE /slots/:id         - Delete slot (Protected)');
  console.log('========================================\n');
  
  // Initialize Telegram Bot
  startTelegramBot();

  // Run cleanup immediately on startup
  await archiveExpiredSlots();

  // Schedule Midnight Cleanup Job for old slots
  cron.schedule('0 0 * * *', archiveExpiredSlots);
  
  console.log('Press CTRL+C to stop\n');
});

export default server;
