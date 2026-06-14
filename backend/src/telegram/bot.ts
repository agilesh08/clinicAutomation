import TelegramBot from 'node-telegram-bot-api';
import dotenv from 'dotenv';
import { setupHandlers } from './handlers';

dotenv.config();

const token = process.env.TELEGRAM_BOT_TOKEN;

export let telegramBot: TelegramBot | null = null;

export const startTelegramBot = () => {
  if (!token || token === 'your_telegram_bot_token_here') {
    console.warn('TELEGRAM_BOT_TOKEN is not configured. Telegram bot will not start.');
    return null;
  }

  const bot = new TelegramBot(token, { polling: true });
  telegramBot = bot;

  // Set the default commands for the bot to show up in the Telegram menu
  bot.setMyCommands([
    { command: '/book', description: 'Book a new appointment' },
    { command: '/myappointments', description: 'View your appointments' },
    { command: '/cancelappointment', description: 'Cancel an appointment' },
    { command: '/help', description: 'Show help message' }
  ]).catch(err => console.error('Failed to set telegram commands:', err));

  setupHandlers(bot);

  console.log('Telegram bot started successfully.');
  
  return bot;
};
