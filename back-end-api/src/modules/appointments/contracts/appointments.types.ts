import { PaginatedResult } from '../../../shared/types/pagination.types';
import { ProfessionalStatus, Weekday } from '../../professionals/contracts/professionals.types';
import { ServiceStatus } from '../../services/contracts/services.types';

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELED'
  | 'NO_SHOW';

export type AppointmentRecord = {
  id: string;
  tenantId: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  createdAt: Date;
  updatedAt: Date;
  customer: {
    id: string;
    name: string;
    phone: string;
  };
  service: {
    id: string;
    name: string;
    durationInMinutes: number;
    priceInCents: number;
    status: ServiceStatus;
  };
  professional: {
    id: string;
    name: string;
    workDays: Weekday[];
    workStartTime: string;
    workEndTime: string;
    breakStartTime?: string | null;
    breakEndTime?: string | null;
    status: ProfessionalStatus;
  };
};

export type AppointmentOverlapRecord = {
  id: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
};

export type AppointmentCustomerOption = {
  id: string;
  name: string;
  phone: string;
};

export type AppointmentServiceOption = {
  id: string;
  name: string;
  durationInMinutes: number;
  priceInCents: number;
};

export type AppointmentProfessionalOption = {
  id: string;
  name: string;
  workDays: Weekday[];
  workStartTime: string;
  workEndTime: string;
  breakStartTime?: string | null;
  breakEndTime?: string | null;
};

export type AppointmentAvailabilitySlot = {
  startTime: string;
  endTime: string;
  label: string;
};

export type CreateAppointmentInput = {
  customerId: string;
  serviceId: string;
  professionalId: string;
  appointmentDate: string;
  startTime: string;
};

export type UpdateAppointmentInput = CreateAppointmentInput;

export type UpdateAppointmentStatusInput = {
  status: AppointmentStatus;
};

export type AppointmentsList = PaginatedResult<AppointmentRecord>;

export type DailyAgendaProfessional = {
  id: string;
  name: string;
  workDays: Weekday[];
  workStartTime: string;
  workEndTime: string;
  breakStartTime?: string | null;
  breakEndTime?: string | null;
  isWorkingDay: boolean;
};

export type DailyAgendaEntry = {
  id: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  customer: {
    id: string;
    name: string;
    phone: string;
  };
  service: {
    id: string;
    name: string;
    durationInMinutes: number;
    priceInCents: number;
  };
  professionalId: string;
};

export type DailyAgendaBlock = {
  id: string;
  blockType: string;
  reason?: string | null;
  professionalId: string;
  date: string;
  startTime: string;
  endTime: string;
  appliesToAllProfessionals: boolean;
};

export type DailyAgendaBoard = {
  date: string;
  weekday: Weekday;
  startHour: string;
  endHour: string;
  professionals: DailyAgendaProfessional[];
  appointments: DailyAgendaEntry[];
  scheduleBlocks: DailyAgendaBlock[];
};

export type AgendaRangeBoard = {
  startDate: string;
  endDate: string;
  startHour: string;
  endHour: string;
  professionals: Omit<DailyAgendaProfessional, 'isWorkingDay'>[];
  appointments: DailyAgendaEntry[];
  scheduleBlocks: DailyAgendaBlock[];
};
