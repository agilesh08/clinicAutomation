import { PrismaClient, Patient } from '@prisma/client';

const prisma = new PrismaClient();

export class PatientRepository {
  async getAllPatients() {
    return prisma.patient.findMany({
      include: {
        appointments: {
          orderBy: [
            { appointmentDate: 'desc' },
            { appointmentTime: 'desc' }
          ],
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }
}

export const patientRepository = new PatientRepository();
