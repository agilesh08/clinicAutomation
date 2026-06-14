import { Router, Request, Response, NextFunction } from 'express';
import { slotController } from '../controllers/slot.controller';
import { createSlotSchema, updateSlotSchema } from '../validations/slot.validation';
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

router.post('/', validate(createSlotSchema), slotController.create);
router.get('/', slotController.getAll);
router.get('/available', slotController.getAvailable);
router.patch('/:id', validate(updateSlotSchema), slotController.update);
router.patch('/:id/enable', slotController.enable);
router.patch('/:id/disable', slotController.disable);
router.delete('/:id', slotController.delete);

export default router;
