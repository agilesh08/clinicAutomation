import { patientRepository } from '../repositories/patient.repository';

export class PatientService {
  async getAllPatients() {
    const patients = await patientRepository.getAllPatients();
    
    return patients.map(patient => {
      const totalAppointments = patient.appointments.length;
      const latestAppointment = patient.appointments[0];
      
      return {
        id: patient.id,
        fullName: patient.fullName,
        age: patient.age,
        mobileNumber: patient.mobileNumber,
        totalAppointments,
        lastAppointmentDate: latestAppointment ? latestAppointment.appointmentDate : null,
        currentStatus: latestAppointment ? latestAppointment.status : null
      };
    });
  }
}

export const patientService = new PatientService();
