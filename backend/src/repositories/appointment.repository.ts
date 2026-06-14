import { PrismaClient, Appointment, Patient, AppointmentStatus } from '@prisma/client';

const prisma = new PrismaClient();

export class AppointmentRepository {
  async createPatient(data: { fullName: string; age: number; mobileNumber: string }): Promise<Patient> {
    return prisma.patient.create({ data });
  }

  async findPatientByMobile(mobileNumber: string): Promise<Patient | null> {
    return prisma.patient.findUnique({ where: { mobileNumber } });
  }

  async findAppointmentByDateTime(date: Date, time: string): Promise<Appointment | null> {
    return prisma.appointment.findFirst({
      where: {
        appointmentDate: date,
        appointmentTime: time,
        status: {
          notIn: ['CANCELLED', 'NO_SHOW']
        }
      }
    });
  }

  async createAppointment(data: {
    appointmentId: string;
    patientId: string;
    appointmentDate: Date;
    appointmentTime: string;
    reasonForVisit?: string;
    status: AppointmentStatus;
  }): Promise<Appointment> {
    return prisma.$transaction(async (tx) => {
      const appointment = await tx.appointment.create({ data });
      await tx.appointmentStatusLog.create({
        data: {
          appointmentId: appointment.id,
          newStatus: appointment.status,
        }
      });
      return appointment;
    });
  }

  async getAppointments(): Promise<Appointment[]> {
    return prisma.appointment.findMany({
      include: { patient: true },
      orderBy: [{ appointmentDate: 'desc' }, { appointmentTime: 'desc' }]
    });
  }

  async getAppointmentByApptId(appointmentId: string): Promise<Appointment | null> {
    return prisma.appointment.findUnique({
      where: { appointmentId },
      include: { patient: true, statusLogs: true }
    });
  }

  async checkAppointmentIdExists(appointmentId: string): Promise<boolean> {
    const existing = await prisma.appointment.findUnique({
      where: { appointmentId }
    });
    return !!existing;
  }

  async updateAppointmentStatus(appointmentId: string, newStatus: AppointmentStatus, oldStatus?: AppointmentStatus): Promise<Appointment> {
    return prisma.$transaction(async (tx) => {
      const appointment = await tx.appointment.update({
        where: { appointmentId },
        data: { status: newStatus }
      });
      
      await tx.appointmentStatusLog.create({
        data: {
          appointmentId: appointment.id,
          oldStatus: oldStatus,
          newStatus: newStatus,
        }
      });
      
      return appointment;
    });
  }

  async deleteAppointment(appointmentId: string): Promise<Appointment> {
    return prisma.appointment.delete({ where: { appointmentId } });
  }
}

export const appointmentRepository = new AppointmentRepository();
