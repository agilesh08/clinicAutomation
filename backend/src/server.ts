import app from './app';
import dotenv from 'dotenv';
import { startTelegramBot } from './telegram/bot';

// Load environment variables from .env file
dotenv.config();

const PORT = process.env.PORT || 3000;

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
  console.log(`Server is running on port ${PORT}`);
  console.log(`Press CTRL+C to stop`);
  
  // Initialize Telegram Bot
  startTelegramBot();

  // Run cleanup immediately on startup
  await archiveExpiredSlots();

  // Schedule Midnight Cleanup Job for old slots
  cron.schedule('0 0 * * *', archiveExpiredSlots);
});

export default server;
