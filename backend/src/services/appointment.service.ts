import { appointmentRepository } from '../repositories/appointment.repository';
import { AppointmentStatus } from '@prisma/client';
import { telegramUserRepository } from '../repositories/telegramUser.repository';
import { telegramBot } from '../telegram/bot';
import { slotService } from './slot.service';

export class AppointmentService {
  private async generateUniqueAppointmentId(): Promise<string> {
    let isUnique = false;
    let appointmentId = '';
    while (!isUnique) {
      appointmentId = Math.floor(1000 + Math.random() * 9000).toString();
      const exists = await appointmentRepository.checkAppointmentIdExists(appointmentId);
      if (!exists) {
        isUnique = true;
      }
    }
    return appointmentId;
  }

  async createAppointment(data: any) {
    const { patient, patientId, appointmentDate, appointmentTime, reasonForVisit } = data;
    const dateObj = new Date(appointmentDate);

    let finalPatientId = patientId;

    if (!finalPatientId) {
      // 1 & 2: Reuse or create patient
      let existingPatient = await appointmentRepository.findPatientByMobile(patient.mobileNumber);
      if (!existingPatient) {
        existingPatient = await appointmentRepository.createPatient(patient);
      }
      finalPatientId = existingPatient.id;
    }

    // 3: Strict Slot Validation
    if (data.slotId) {
      const slot = await slotService.getSlotById(data.slotId);
      if (!slot) throw new Error('Slot not found');
      if (slot.isArchived) throw new Error('Cannot book an archived slot');
      if (!slot.isActive) throw new Error('Cannot book an inactive slot');
      if (slot.bookedCount >= slot.capacity) throw new Error('Slot is fully booked');
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (slot.slotDate < today) throw new Error('Cannot book a slot in the past');
    } else {
      // 6: Prevent duplicate booking for the same date and time slot manually
      const existingAppointment = await appointmentRepository.findAppointmentByDateTime(dateObj, appointmentTime);
      if (existingAppointment) {
        throw new Error('Time slot is already booked');
      }
    }

    // 4: Generate unique 4-digit appointmentId
    const appointmentId = await this.generateUniqueAppointmentId();

    // 4 & 8: Save appointment and log initial status
    return appointmentRepository.createAppointment({
      appointmentId,
      patientId: finalPatientId,
      appointmentDate: dateObj,
      appointmentTime,
      reasonForVisit,
      status: AppointmentStatus.PENDING
    });
  }

  async getAppointments() {
    return appointmentRepository.getAppointments();
  }

  async getAppointmentByApptId(appointmentId: string) {
    const appointment = await appointmentRepository.getAppointmentByApptId(appointmentId);
    if (!appointment) throw new Error('Appointment not found');
    return appointment;
  }

  async updateAppointmentStatus(appointmentId: string, newStatus: AppointmentStatus) {
    const appointment = await appointmentRepository.getAppointmentByApptId(appointmentId);
    if (!appointment) throw new Error('Appointment not found');
    
    if (appointment.status === newStatus) {
      return appointment; // No change needed
    }

    const updatedAppointment = await appointmentRepository.updateAppointmentStatus(appointmentId, newStatus, appointment.status);

    // Send Telegram Notification
    try {
      const telegramUser = await telegramUserRepository.getByPatientId(appointment.patientId);
      if (telegramUser && telegramBot) {
        let message = '';
        // Note: appointment includes patient due to getAppointmentByApptId relation
        const patientName = (appointment as any).patient.fullName;
        
        switch (newStatus) {
          case 'ARRIVED':
            const timeOptions: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hour12: true };
            const timeString = new Date().toLocaleTimeString('en-US', timeOptions);
            message = `Hello ${patientName},\n\nYour arrival has been successfully registered at our clinic.\n\nArrival Time:\n${timeString}\n\nThank you for choosing our clinic.\n\nClinic Management System`;
            break;
          case 'COMPLETED':
            message = `Hello ${patientName},\n\nYour consultation has been completed successfully.\n\nThank you for visiting our clinic.\n\nClinic Management System`;
            break;
          case 'NO_SHOW':
            message = `Hello ${patientName},\n\nYou were marked as Not Arrived for your scheduled appointment.\n\nIf you wish to reschedule your appointment, please contact the clinic.\n\nClinic Management System`;
            break;
          case 'CANCELLED':
            message = `Hello ${patientName},\n\nYour appointment has been cancelled.\n\nPlease contact the clinic if you would like to book another appointment.\n\nClinic Management System`;
            break;
        }
        if (message) {
          console.log(`Attempting to send Telegram message to ${telegramUser.telegramId} for status ${newStatus}`);
          // Send message asynchronously, catching any errors without throwing
          telegramBot.sendMessage(telegramUser.telegramId, message).catch((err: any) => {
            console.error('Failed to send telegram notification:', err);
          });
        }
      }
    } catch (err) {
      console.error('Error preparing telegram notification:', err);
    }

    return updatedAppointment;
  }

  async deleteAppointment(appointmentId: string) {
    // Check if exists
    await this.getAppointmentByApptId(appointmentId);
    return appointmentRepository.deleteAppointment(appointmentId);
  }
}

export const appointmentService = new AppointmentService();
