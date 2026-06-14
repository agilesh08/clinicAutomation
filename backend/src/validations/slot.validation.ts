import { z } from 'zod';

export const createSlotSchema = z.object({
  body: z.object({
    slotDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    slotTime: z.string().regex(/^\d{2}:\d{2}( [AP]M)?$/, 'Time must be in HH:MM or HH:MM AM/PM format'),
  }),
});

export const updateSlotSchema = z.object({
  body: z.object({
    isBooked: z.boolean().optional(),
    slotDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    slotTime: z.string().regex(/^\d{2}:\d{2}( [AP]M)?$/).optional(),
  }),
});
