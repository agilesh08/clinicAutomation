import { Request, Response } from 'express';
import { appointmentService } from '../services/appointment.service';

export class AppointmentController {
  async create(req: Request, res: Response) {
    try {
      const appointment = await appointmentService.createAppointment(req.body);
      res.status(201).json({ success: true, data: appointment });
    } catch (error: any) {
      if (error.message === 'Time slot is already booked') {
        res.status(409).json({ success: false, error: error.message });
      } else {
        res.status(400).json({ success: false, error: error.message });
      }
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const appointments = await appointmentService.getAppointments();
      res.status(200).json({ success: true, data: appointments });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getByApptId(req: Request, res: Response) {
    try {
      const appointment = await appointmentService.getAppointmentByApptId(req.params.appointmentId);
      res.status(200).json({ success: true, data: appointment });
    } catch (error: any) {
      res.status(404).json({ success: false, error: error.message });
    }
  }

  async updateStatus(req: Request, res: Response) {
    try {
      const appointment = await appointmentService.updateAppointmentStatus(req.params.appointmentId, req.body.status);
      res.status(200).json({ success: true, data: appointment });
    } catch (error: any) {
      if (error.message === 'Appointment not found') {
        res.status(404).json({ success: false, error: error.message });
      } else {
        res.status(400).json({ success: false, error: error.message });
      }
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await appointmentService.deleteAppointment(req.params.appointmentId);
      res.status(200).json({ success: true, message: 'Appointment deleted successfully' });
    } catch (error: any) {
      if (error.message === 'Appointment not found') {
        res.status(404).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: error.message });
      }
    }
  }
}

export const appointmentController = new AppointmentController();
