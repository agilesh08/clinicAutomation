import { Router, Request, Response, NextFunction } from 'express';
import { appointmentController } from '../controllers/appointment.controller';
import { createAppointmentSchema, updateAppointmentStatusSchema } from '../validations/appointment.validation';
import { AnyZodObject } from 'zod';

const router = Router();

const validate = (schema: AnyZodObject) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    await schema.parseAsync({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    return next();
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.errors });
  }
};

router.post('/', validate(createAppointmentSchema), appointmentController.create);
router.get('/', appointmentController.getAll);
router.get('/:appointmentId', appointmentController.getByApptId);
router.patch('/:appointmentId/status', validate(updateAppointmentStatusSchema), appointmentController.updateStatus);
router.delete('/:appointmentId', appointmentController.delete);

export default router;
