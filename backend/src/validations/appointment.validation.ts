import { z } from 'zod';
import { AppointmentStatus } from '@prisma/client';

export const createAppointmentSchema = z.object({
  body: z.object({
    patient: z.object({
      fullName: z.string().min(2, 'Full name is required'),
      age: z.number().int().positive('Age must be a positive number'),
      mobileNumber: z.string().min(10, 'Valid mobile number is required'),
    }),
    appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    appointmentTime: z.string().regex(/^\d{2}:\d{2}$/, 'Time must be in HH:MM format'),
    reasonForVisit: z.string().optional(),
  }),
});

export const updateAppointmentStatusSchema = z.object({
  body: z.object({
    status: z.nativeEnum(AppointmentStatus),
  }),
});
