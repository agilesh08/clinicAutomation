import { slotRepository } from '../repositories/slot.repository';

export class SlotService {
  async createSlot(data: { slotDate: string; slotTime: string; capacity?: number }) {
    const dateObj = new Date(data.slotDate);
    return slotRepository.createSlot({
      slotDate: dateObj,
      slotTime: data.slotTime,
      capacity: data.capacity !== undefined ? data.capacity : 1
    });
  }

  async getAllSlots() {
    return slotRepository.getAllSlots();
  }

  async getAvailableSlots() {
    return slotRepository.getAvailableSlots();
  }

  async getSlotById(id: string) {
    const slot = await slotRepository.getSlotById(id);
    if (!slot) throw new Error('Slot not found');
    return slot;
  }

  async updateSlot(id: string, data: { slotDate?: string; slotTime?: string; capacity?: number; isActive?: boolean; isArchived?: boolean }) {
    await this.getSlotById(id); // Check existence
    
    const updateData: any = { ...data };
    if (data.slotDate) {
      updateData.slotDate = new Date(data.slotDate);
    }
    
    return slotRepository.updateSlot(id, updateData);
  }

  async deleteSlot(id: string) {
    await this.getSlotById(id);
    return slotRepository.deleteSlot(id);
  }

  async markSlotAsBooked(id: string) {
    // This increments bookedCount. Ensure it doesn't exceed capacity.
    const slot = await this.getSlotById(id);
    if (slot.bookedCount >= slot.capacity) {
      throw new Error('Slot is fully booked');
    }
    return slotRepository.incrementBookedCount(id);
  }
  
  async decrementBookedCountByDateTime(slotDate: string | Date, slotTime: string) {
    const dateObj = typeof slotDate === 'string' ? new Date(slotDate) : slotDate;
    return slotRepository.decrementBookedCountByDateTime(dateObj, slotTime);
  }
}

export const slotService = new SlotService();
