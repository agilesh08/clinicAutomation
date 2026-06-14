import { Request, Response } from 'express';
import { patientService } from '../services/patient.service';

export class PatientController {
  async getAll(req: Request, res: Response) {
    try {
      const patients = await patientService.getAllPatients();
      res.status(200).json({ success: true, data: patients });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

export const patientController = new PatientController();
