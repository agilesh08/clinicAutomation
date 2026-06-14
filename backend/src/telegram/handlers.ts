import TelegramBot from 'node-telegram-bot-api';
import { conversationService } from './conversation.service';
import { appointmentService } from '../services/appointment.service';
import { slotService } from '../services/slot.service';
import { telegramUserRepository } from '../repositories/telegramUser.repository';
import { appointmentRepository } from '../repositories/appointment.repository';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const setupHandlers = (bot: TelegramBot) => {
  bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    conversationService.clearSession(chatId);
    bot.sendMessage(chatId, 'Welcome to the Clinic Appointment Bot!\n\nUse /help to see available commands, /book to start booking, or /myappointments to view your appointments.');
  });

  bot.onText(/\/help/, (msg) => {
    const chatId = msg.chat.id;
    const helpText = `Available commands:
/start - Start interaction
/help - Show this help message
/book - Book a new appointment
/myappointments - View your appointments`;
    bot.sendMessage(chatId, helpText);
  });

  bot.onText(/\/myappointments/, async (msg) => {
    const chatId = msg.chat.id;
    try {
      console.log(`[DEBUG] /myappointments invoked by chatId: ${chatId}`);
      const appointments = await telegramUserRepository.getAppointmentsByTelegramId(chatId.toString());
      console.log(`[DEBUG] Active appointments found: ${appointments?.length || 0}`);

      if (!appointments || appointments.length === 0) {
        bot.sendMessage(chatId, 'You have no active appointments.');
        return;
      }
      
      let response = 'Your Active Appointments\n\n';
      appointments.forEach((appt, index) => {
        response += `${index + 1}.\n`;
        response += `Appointment ID: ${appt.appointmentId}\n`;
        response += `Date: ${appt.appointmentDate.toISOString().split('T')[0]}\n`;
        response += `Time: ${appt.appointmentTime}\n`;
        response += `Status: ${appt.status}\n\n`;
      });
      bot.sendMessage(chatId, response);
    } catch (error) {
      console.error(error);
      bot.sendMessage(chatId, 'Failed to fetch appointments. Please try again later.');
    }
  });

  bot.onText(/\/cancelappointment/, async (msg) => {
    const chatId = msg.chat.id;
    try {
      const appointments = await telegramUserRepository.getAppointmentsByTelegramId(chatId.toString());
      if (!appointments || appointments.length === 0) {
        bot.sendMessage(chatId, 'You have no active appointments to cancel.');
        return;
      }
      
      let response = 'Your Active Appointments\n\n';
      const cancelMap = appointments.map((appt, index) => {
        const mappedIndex = index + 1;
        response += `${mappedIndex}.\n`;
        response += `Appointment ID: ${appt.appointmentId}\n`;
        response += `Date: ${appt.appointmentDate.toISOString().split('T')[0]}\n`;
        response += `Time: ${appt.appointmentTime}\n\n`;
        return {
          index: mappedIndex,
          appointmentId: appt.appointmentId
        };
      });
      
      response += 'Reply with the appointment number.';
      
      conversationService.setSession(chatId, {
        step: 'CANCEL_AWAITING_SELECTION',
        data: {},
        cancelMap
      });
      bot.sendMessage(chatId, response);
    } catch (error) {
      console.error(error);
      bot.sendMessage(chatId, 'Failed to fetch appointments. Please try again later.');
    }
  });

  bot.onText(/\/book/, async (msg) => {
    const chatId = msg.chat.id;
    try {
      const session = conversationService.getSession(chatId);
      console.log(`[DEBUG] /book invoked by chatId: ${chatId}. Current session step: ${session.step}`);
      
      // 1. Check for unfinished booking session
      if (session.step !== 'IDLE' && session.step !== 'RESUME_BOOKING_PROMPT') {
        session.pausedStep = session.step;
        session.step = 'RESUME_BOOKING_PROMPT';
        conversationService.setSession(chatId, session);
        bot.sendMessage(chatId, "You have an unfinished booking.\nWould you like to continue?", {
          reply_markup: {
            keyboard: [[{ text: 'YES' }, { text: 'NO' }]],
            one_time_keyboard: true,
            resize_keyboard: true
          }
        });
        return;
      }

      // 2. Fresh booking: Check for active appointments
      const activeAppointments = await telegramUserRepository.getAppointmentsByTelegramId(chatId.toString());
      
      if (activeAppointments && activeAppointments.length > 0) {
        let response = 'It seems you already have an active appointment.\n\n';
        if (activeAppointments.length > 1) {
          response = 'You currently have active appointments:\n\n';
        }
        
        activeAppointments.forEach((appt, index) => {
          if (activeAppointments.length > 1) {
            response += `${index + 1})\n`;
          }
          response += `Appointment ID: ${appt.appointmentId}\n`;
          response += `Date: ${appt.appointmentDate.toISOString().split('T')[0]}\n`;
          response += `Time: ${appt.appointmentTime}\n`;
          if (activeAppointments.length === 1) {
            response += `Status: ${appt.status}\n`;
          }
          response += '\n';
        });
        
        response += 'Would you like to book another appointment?';
        
        conversationService.setSession(chatId, { step: 'AWAITING_ACTIVE_APPT_OVERRIDE', data: {} });
        bot.sendMessage(chatId, response, {
          reply_markup: {
            keyboard: [[{ text: 'YES' }, { text: 'NO' }]],
            one_time_keyboard: true,
            resize_keyboard: true
          }
        });
      } else {
        conversationService.setSession(chatId, { step: 'AWAITING_NAME', data: {} });
        bot.sendMessage(chatId, "Let's book an appointment.\n\nWhat is your full name?");
      }
    } catch (err) {
      console.error(err);
      bot.sendMessage(chatId, "An error occurred. Please try again.");
    }
  });

  bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text?.trim() || '';

    // Ignore commands
    if (text.startsWith('/')) return;

    const session = conversationService.getSession(chatId);

    if (session.step === 'IDLE') return;

    try {
      switch (session.step) {
        case 'AWAITING_ACTIVE_APPT_OVERRIDE':
          if (text.toUpperCase() === 'YES') {
            conversationService.setSession(chatId, { step: 'AWAITING_NAME', data: {} });
            bot.sendMessage(chatId, "Let's book an appointment.\n\nWhat is your full name?", {
              reply_markup: { remove_keyboard: true }
            });
          } else if (text.toUpperCase() === 'NO') {
            conversationService.clearSession(chatId);
            bot.sendMessage(chatId, "No problem.\n\nYou can view your appointments using:\n/myappointments\n\nor cancel them using:\n/cancelappointment", {
              reply_markup: { remove_keyboard: true }
            });
          } else {
            bot.sendMessage(chatId, 'Please reply YES or NO from the keyboard.');
          }
          break;

        case 'RESUME_BOOKING_PROMPT':
          if (text.toUpperCase() === 'YES') {
            session.step = session.pausedStep || 'AWAITING_NAME';
            session.pausedStep = undefined;
            conversationService.setSession(chatId, session);
            bot.sendMessage(chatId, `Resuming booking. Please continue by replying to the previous prompt (Current step: ${session.step}).`, {
              reply_markup: { remove_keyboard: true }
            });
          } else if (text.toUpperCase() === 'NO') {
            conversationService.clearSession(chatId);
            bot.sendMessage(chatId, 'Previous booking state cleared. Type /book to start a fresh booking.', {
              reply_markup: { remove_keyboard: true }
            });
          } else {
            bot.sendMessage(chatId, 'Please reply YES or NO from the keyboard.');
          }
          break;

        case 'AWAITING_NAME':
          if (text.length < 2) {
            bot.sendMessage(chatId, 'Please enter a valid full name.');
            return;
          }
          session.data.fullName = text;
          session.step = 'AWAITING_AGE';
          conversationService.setSession(chatId, session);
          bot.sendMessage(chatId, 'Great! What is your age?');
          break;

        case 'AWAITING_AGE':
          const age = parseInt(text);
          if (isNaN(age) || age <= 0 || age > 150) {
            bot.sendMessage(chatId, 'Please enter a valid age (a positive number).');
            return;
          }
          session.data.age = age;
          session.step = 'AWAITING_MOBILE';
          conversationService.setSession(chatId, session);
          bot.sendMessage(chatId, 'Thank you. What is your mobile number? (At least 10 digits)');
          break;

        case 'AWAITING_MOBILE':
          if (text.length < 10) {
            bot.sendMessage(chatId, 'Please enter a valid mobile number with at least 10 digits.');
            return;
          }
          session.data.mobileNumber = text;
          session.step = 'AWAITING_REASON';
          conversationService.setSession(chatId, session);
          bot.sendMessage(chatId, 'What is the reason for your visit?');
          break;

        case 'AWAITING_REASON':
          session.data.reasonForVisit = text;
          
          // Fetch available slots
          const availableSlots = await slotService.getAvailableSlots();
          if (availableSlots.length === 0) {
            bot.sendMessage(chatId, 'Sorry, there are no available slots right now. Please try again later.');
            conversationService.clearSession(chatId);
            return;
          }

          let slotsMessage = 'Available Slots\n\n';
          const slotsMap = availableSlots.map((slot, index) => {
            const mappedIndex = index + 1;
            const formattedDate = slot.slotDate.toISOString().split('T')[0];
            const remaining = slot.capacity - slot.bookedCount;
            slotsMessage += `${mappedIndex}.\n`;
            slotsMessage += `${formattedDate}\n`;
            slotsMessage += `${slot.slotTime}\n\n`;
            slotsMessage += `Available:\n${remaining} / ${slot.capacity}\n\n`;
            return {
              index: mappedIndex,
              id: slot.id,
              slotDate: slot.slotDate,
              slotTime: slot.slotTime
            };
          });

          slotsMessage += 'Please reply with the number of your chosen slot (e.g., 1)';
          
          session.slotsMap = slotsMap;
          session.step = 'AWAITING_SLOT';
          conversationService.setSession(chatId, session);
          bot.sendMessage(chatId, slotsMessage);
          break;

        case 'AWAITING_SLOT':
          const selectedIndex = parseInt(text);
          if (isNaN(selectedIndex) || !session.slotsMap) {
            bot.sendMessage(chatId, 'Please enter a valid number.');
            return;
          }
          
          const selectedSlot = session.slotsMap.find(s => s.index === selectedIndex);
          if (!selectedSlot) {
            bot.sendMessage(chatId, 'Invalid selection. Please choose a number from the list.');
            return;
          }

          const chosenDate = selectedSlot.slotDate.toISOString().split('T')[0];
          session.data.appointmentDate = chosenDate;
          session.data.appointmentTime = selectedSlot.slotTime;
          session.data.slotId = selectedSlot.id;
          session.step = 'AWAITING_CONFIRMATION';
          conversationService.setSession(chatId, session);
          
          const summary = `Please confirm your appointment details:

Name: ${session.data.fullName}
Age: ${session.data.age}
Mobile: ${session.data.mobileNumber}
Reason: ${session.data.reasonForVisit}
Date: ${session.data.appointmentDate}
Time: ${session.data.appointmentTime}

Confirm Appointment? (YES / NO)`;

          bot.sendMessage(chatId, summary, {
            reply_markup: {
              keyboard: [[{ text: 'YES' }, { text: 'NO' }]],
              one_time_keyboard: true,
              resize_keyboard: true
            }
          });
          break;

        case 'AWAITING_CONFIRMATION':
          if (text.toUpperCase() === 'YES') {
            try {
              // 1. Setup Telegram Mapping if it doesn't exist AND fetch final Patient ID
              let finalPatientId = session.data.patientId;
              let finalFullName = session.data.fullName;

              if (!finalPatientId) {
                // Not mapped yet
                let patient = await appointmentRepository.findPatientByMobile(session.data.mobileNumber!);
                if (!patient) {
                  patient = await appointmentRepository.createPatient({
                    fullName: session.data.fullName!,
                    age: session.data.age!,
                    mobileNumber: session.data.mobileNumber!
                  });
                }
                finalPatientId = patient.id;
                finalFullName = patient.fullName;
                
                // Check if mapping already exists before creating to prevent unique constraint errors
                const existingMap = await telegramUserRepository.getByTelegramId(chatId.toString());
                if (!existingMap) {
                  await telegramUserRepository.createMapping(chatId.toString(), patient.id);
                } else if (existingMap.patientId !== patient.id) {
                  // User exists but mapped to different patient? Rare, but just in case we don't crash
                  console.warn(`User ${chatId} already mapped to ${existingMap.patientId}, but booking for ${patient.id}`);
                }
              } else {
                // Fetch the existing mapped patient to display Name in confirmation
                const existingPatient = await prisma.patient.findUnique({ where: { id: finalPatientId }});
                if (existingPatient) {
                  finalFullName = existingPatient.fullName;
                }
              }

              // 2. Create Appointment with finalPatientId
              const appointment = await appointmentService.createAppointment({
                patientId: finalPatientId, // Provide patientId directly
                appointmentDate: session.data.appointmentDate!,
                appointmentTime: session.data.appointmentTime!,
                reasonForVisit: session.data.reasonForVisit!,
                slotId: session.data.slotId
              });

              // 3. Mark Slot as booked
              if (session.data.slotId) {
                await slotService.markSlotAsBooked(session.data.slotId);
              }

              const successMessage = `✅ Appointment Confirmed\n\nAppointment ID: ${appointment.appointmentId}\nPatient Name: ${finalFullName || 'Patient'}\nDate: ${session.data.appointmentDate}\nTime: ${session.data.appointmentTime}\nStatus: ${appointment.status}`;

              conversationService.clearSession(chatId); // Clear session completely before sending success message
              bot.sendMessage(chatId, successMessage, {
                 reply_markup: { remove_keyboard: true }
              });
            } catch (err: any) {
              conversationService.clearSession(chatId); // Clear session completely before sending error message
              bot.sendMessage(chatId, `An error occurred while booking: ${err.message}. Please try again later by typing /book.`, {
                  reply_markup: { remove_keyboard: true }
              });
            }
          } else if (text.toUpperCase() === 'NO') {
            conversationService.clearSession(chatId); // Clear session completely before sending cancel message
            bot.sendMessage(chatId, 'Booking cancelled. Type /book to start again.', {
                reply_markup: { remove_keyboard: true }
            });
          } else {
            bot.sendMessage(chatId, 'Please select YES or NO from the keyboard.');
          }
          break;
          
        case 'CANCEL_AWAITING_SELECTION':
          const cancelIndex = parseInt(text);
          if (isNaN(cancelIndex) || !session.cancelMap) {
            bot.sendMessage(chatId, 'Please enter a valid number.');
            return;
          }
          
          const selectedCancel = session.cancelMap.find(s => s.index === cancelIndex);
          if (!selectedCancel) {
            bot.sendMessage(chatId, 'Invalid selection. Please choose a number from the list.');
            return;
          }

          session.data.cancelAppointmentId = selectedCancel.appointmentId;
          session.step = 'CANCEL_AWAITING_CONFIRMATION';
          conversationService.setSession(chatId, session);
          
          bot.sendMessage(chatId, `Are you sure you want to cancel this appointment?\n\nAppointment ID: ${selectedCancel.appointmentId}`, {
            reply_markup: {
              keyboard: [[{ text: 'YES' }, { text: 'NO' }]],
              one_time_keyboard: true,
              resize_keyboard: true
            }
          });
          break;
          
        case 'CANCEL_AWAITING_CONFIRMATION':
          if (text.toUpperCase() === 'YES') {
            try {
              const appointmentId = session.data.cancelAppointmentId!;
              // 1. Fetch appointment to get date/time for slot decrement
              const appointment = await appointmentService.getAppointmentByApptId(appointmentId);
              
              // 2. Update status to CANCELLED
              await appointmentService.updateAppointmentStatus(appointmentId, 'CANCELLED');
              
              // 3. Decrement slot count
              await slotService.decrementBookedCountByDateTime(appointment.appointmentDate, appointment.appointmentTime);

              conversationService.clearSession(chatId);
              bot.sendMessage(chatId, `Appointment Cancelled Successfully\n\nAppointment ID: ${appointment.appointmentId}\n\nWe hope to serve you again.`, {
                 reply_markup: { remove_keyboard: true }
              });
            } catch (err: any) {
              conversationService.clearSession(chatId);
              bot.sendMessage(chatId, `Failed to cancel appointment: ${err.message}`, {
                  reply_markup: { remove_keyboard: true }
              });
            }
          } else if (text.toUpperCase() === 'NO') {
            conversationService.clearSession(chatId);
            bot.sendMessage(chatId, 'Cancellation aborted.', {
                reply_markup: { remove_keyboard: true }
            });
          } else {
            bot.sendMessage(chatId, 'Please select YES or NO from the keyboard.');
          }
          break;
      }
    } catch (error) {
      console.error('Error handling message:', error);
      bot.sendMessage(chatId, 'Something went wrong. Please type /book to restart the process.');
      conversationService.clearSession(chatId);
    }
  });

  bot.on('polling_error', (error) => {
    console.error('Telegram polling error:', error.message);
  });
};
