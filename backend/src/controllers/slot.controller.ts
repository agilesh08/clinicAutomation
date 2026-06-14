import { Request, Response } from 'express';
import { slotService } from '../services/slot.service';

export class SlotController {
  async create(req: Request, res: Response) {
    try {
      const slot = await slotService.createSlot(req.body);
      res.status(201).json({ success: true, data: slot });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const slots = await slotService.getAllSlots();
      res.status(200).json({ success: true, data: slots });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getAvailable(req: Request, res: Response) {
    try {
      const slots = await slotService.getAvailableSlots();
      res.status(200).json({ success: true, data: slots });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const slot = await slotService.updateSlot(req.params.id, req.body);
      res.status(200).json({ success: true, data: slot });
    } catch (error: any) {
      if (error.message === 'Slot not found') {
        res.status(404).json({ success: false, error: error.message });
      } else {
        res.status(400).json({ success: false, error: error.message });
      }
    }
  }

  async enable(req: Request, res: Response) {
    try {
      const slot = await slotService.updateSlot(req.params.id, { isActive: true });
      res.status(200).json({ success: true, data: slot });
    } catch (error: any) {
      if (error.message === 'Slot not found') {
        res.status(404).json({ success: false, error: error.message });
      } else {
        res.status(400).json({ success: false, error: error.message });
      }
    }
  }

  async disable(req: Request, res: Response) {
    try {
      const slot = await slotService.updateSlot(req.params.id, { isActive: false });
      res.status(200).json({ success: true, data: slot });
    } catch (error: any) {
      if (error.message === 'Slot not found') {
        res.status(404).json({ success: false, error: error.message });
      } else {
        res.status(400).json({ success: false, error: error.message });
      }
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await slotService.deleteSlot(req.params.id);
      res.status(200).json({ success: true, message: 'Slot deleted successfully' });
    } catch (error: any) {
      if (error.message === 'Slot not found') {
        res.status(404).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: error.message });
      }
    }
  }
}

export const slotController = new SlotController();
