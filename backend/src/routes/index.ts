import { Router, Request, Response } from 'express';

import appointmentRoutes from './appointment.routes';
import slotRoutes from './slot.routes';
import authRoutes from './auth.routes';
import patientRoutes from './patient.routes';
import { authenticateJWT } from '../middlewares/auth.middleware';

const router = Router();

/**
 * @route   GET /
 * @desc    Root API message
 * @access  Public
 */
router.get('/', (req: Request, res: Response) => {
  res.send('Clinic Automation Backend Running');
});

/**
 * @route   GET /health
 * @desc    Health check endpoint for application status monitoring
 * @access  Public
 */
router.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Backend Running"
  });
});

console.log('Auth routes mounted');
router.use('/auth', authRoutes);
router.use('/appointments', authenticateJWT, appointmentRoutes);
router.use('/slots', authenticateJWT, slotRoutes);
router.use('/patients', authenticateJWT, patientRoutes);

export default router;
