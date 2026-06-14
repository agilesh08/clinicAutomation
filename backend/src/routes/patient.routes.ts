import { Router } from 'express';
import { patientController } from '../controllers/patient.controller';

const router = Router();

router.get('/', patientController.getAll.bind(patientController));

export default router;
