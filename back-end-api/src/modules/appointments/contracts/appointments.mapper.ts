import {
  AgendaRangeBoard,
  AppointmentAvailabilitySlot,
  AppointmentCustomerOption,
  DailyAgendaBoard,
  AppointmentProfessionalOption,
  AppointmentRecord,
  AppointmentServiceOption,
} from './appointments.types';

export function toAppointmentResponse(appointment: AppointmentRecord) {
  return {
    id: appointment.id,
    appointmentDate: appointment.appointmentDate,
    startTime: appointment.startTime,
    endTime: appointment.endTime,
    status: appointment.status,
    createdAt: appointment.createdAt,
    updatedAt: appointment.updatedAt,
    customer: appointment.customer,
    service: appointment.service,
    professional: appointment.professional,
  };
}

export function toAppointmentCustomerOptionResponse(customer: AppointmentCustomerOption) {
  return customer;
}

export function toAppointmentServiceOptionResponse(service: AppointmentServiceOption) {
  return service;
}

export function toAppointmentProfessionalOptionResponse(
  professional: AppointmentProfessionalOption,
) {
  return professional;
}

export function toAppointmentAvailabilitySlotResponse(slot: AppointmentAvailabilitySlot) {
  return slot;
}

export function toDailyAgendaResponse(board: DailyAgendaBoard) {
  return board;
}

export function toAgendaRangeResponse(board: AgendaRangeBoard) {
  return board;
}
