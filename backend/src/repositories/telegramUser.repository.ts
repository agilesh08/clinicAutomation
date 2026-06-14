import { PrismaClient, TelegramUser } from '@prisma/client';

const prisma = new PrismaClient();

export class TelegramUserRepository {
  async getByTelegramId(telegramId: string): Promise<TelegramUser | null> {
    return prisma.telegramUser.findUnique({
      where: { telegramId }
    });
  }

  async getByPatientId(patientId: string): Promise<TelegramUser | null> {
    return prisma.telegramUser.findFirst({
      where: { patientId }
    });
  }

  async createMapping(telegramId: string, patientId: string): Promise<TelegramUser> {
    return prisma.telegramUser.create({
      data: { telegramId, patientId }
    });
  }

  async getAppointmentsByTelegramId(telegramId: string) {
    const user = await this.getByTelegramId(telegramId);
    if (!user) return null;

    return prisma.appointment.findMany({
      where: { 
        patientId: user.patientId,
        status: { in: ['PENDING', 'ARRIVED'] }
      },
      orderBy: [
        { appointmentDate: 'asc' },
        { appointmentTime: 'asc' }
      ]
    });
  }
}

export const telegramUserRepository = new TelegramUserRepository();
