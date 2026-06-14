import { PrismaClient, AppointmentSlot } from '@prisma/client';

const prisma = new PrismaClient();

export class SlotRepository {
  async createSlot(data: { slotDate: Date; slotTime: string; capacity?: number }): Promise<AppointmentSlot> {
    return prisma.appointmentSlot.create({ data });
  }

  async getAllSlots(): Promise<AppointmentSlot[]> {
    return prisma.appointmentSlot.findMany({
      orderBy: [{ slotDate: 'asc' }, { slotTime: 'asc' }]
    });
  }

  async getAvailableSlots(): Promise<AppointmentSlot[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const slots = await prisma.appointmentSlot.findMany({
      where: { 
        isActive: true, 
        isArchived: false,
        slotDate: { gte: today }
      },
      orderBy: [{ slotDate: 'asc' }, { slotTime: 'asc' }]
    });
    // Filter in-memory since comparing two columns (bookedCount < capacity) natively in basic prisma findMany requires raw queries or specific setup, this is simpler
    return slots.filter(slot => slot.bookedCount < slot.capacity);
  }

  async getSlotById(id: string): Promise<AppointmentSlot | null> {
    return prisma.appointmentSlot.findUnique({ where: { id } });
  }

  async updateSlot(id: string, data: Partial<{ slotDate: Date; slotTime: string; capacity: number; isActive: boolean; isArchived: boolean }>): Promise<AppointmentSlot> {
    return prisma.appointmentSlot.update({
      where: { id },
      data
    });
  }

  async deleteSlot(id: string): Promise<AppointmentSlot> {
    return prisma.appointmentSlot.delete({ where: { id } });
  }

  async incrementBookedCount(id: string): Promise<AppointmentSlot> {
    return prisma.appointmentSlot.update({
      where: { id },
      data: { bookedCount: { increment: 1 } }
    });
  }

  async decrementBookedCountByDateTime(slotDate: Date, slotTime: string): Promise<AppointmentSlot | null> {
    const slot = await prisma.appointmentSlot.findFirst({
      where: { slotDate, slotTime }
    });
    if (!slot) return null;
    return prisma.appointmentSlot.update({
      where: { id: slot.id },
      data: { bookedCount: { decrement: 1 } }
    });
  }
}

export const slotRepository = new SlotRepository();
