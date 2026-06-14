export type BookingStep = 
  | 'IDLE' 
  | 'AWAITING_NAME' 
  | 'AWAITING_AGE' 
  | 'AWAITING_MOBILE' 
  | 'AWAITING_REASON' 
  | 'AWAITING_SLOT' 
  | 'AWAITING_CONFIRMATION'
  | 'RESUME_BOOKING_PROMPT'
  | 'CANCEL_AWAITING_SELECTION'
  | 'CANCEL_AWAITING_CONFIRMATION'
  | 'AWAITING_ACTIVE_APPT_OVERRIDE';

export interface AvailableSlotMap {
  index: number;
  id: string;
  slotDate: Date;
  slotTime: string;
}

export interface CancelAppointmentMap {
  index: number;
  appointmentId: string;
}

export interface BookingState {
  step: BookingStep;
  pausedStep?: BookingStep; // To remember state if user types /book while in a session
  lastUpdatedAt?: number;
  data: {
    patientId?: string;
    fullName?: string;
    age?: number;
    mobileNumber?: string;
    reasonForVisit?: string;
    appointmentDate?: string; // Stored as ISO string
    appointmentTime?: string;
    slotId?: string;
    cancelAppointmentId?: string;
  };
  slotsMap?: AvailableSlotMap[];
  cancelMap?: CancelAppointmentMap[];
}

export class ConversationService {
  private sessions = new Map<number, BookingState>();
  private readonly SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

  getSession(chatId: number): BookingState {
    const session = this.sessions.get(chatId);
    if (session) {
      if (session.lastUpdatedAt && Date.now() - session.lastUpdatedAt > this.SESSION_TIMEOUT_MS) {
        // Session expired
        this.clearSession(chatId);
        return { step: 'IDLE', data: {} };
      }
      return session;
    }
    return { step: 'IDLE', data: {} };
  }

  setSession(chatId: number, state: BookingState) {
    state.lastUpdatedAt = Date.now();
    this.sessions.set(chatId, state);
  }

  clearSession(chatId: number) {
    this.sessions.delete(chatId);
  }
}

export const conversationService = new ConversationService();
