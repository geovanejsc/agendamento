export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELED'
  | 'NO_SHOW';

export interface AppointmentEntity {
  id: string;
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
  };
  professional: {
    id: string;
    name: string;
  };
}

export interface AppointmentCustomerOption {
  id: string;
  name: string;
  phone: string;
}

export interface AppointmentServiceOption {
  id: string;
  name: string;
  durationInMinutes: number;
  priceInCents: number;
}

export interface AppointmentProfessionalOption {
  id: string;
  name: string;
  workDays: string[];
  workStartTime: string;
  workEndTime: string;
  breakStartTime?: string | null;
  breakEndTime?: string | null;
}

export interface AppointmentAvailabilitySlot {
  startTime: string;
  endTime: string;
  label: string;
}

export interface CreateAppointmentDto {
  customerId: string;
  serviceId: string;
  professionalId: string;
  appointmentDate: string;
  startTime: string;
}

export interface UpdateAppointmentDto extends CreateAppointmentDto {
  id: string;
}

export interface UpdateAppointmentStatusDto {
  id: string;
  status: AppointmentStatus;
}

export interface ListAppointmentsParams {
  page?: number;
  pageSize?: number;
}

export type AppointmentApi = {
  id: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  createdAt: string | Date;
  updatedAt: string | Date;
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
  professional: {
    id: string;
    name: string;
  };
};

export interface AgendaProfessional {
  id: string;
  name: string;
  workDays: string[];
  workStartTime: string;
  workEndTime: string;
  breakStartTime?: string | null;
  breakEndTime?: string | null;
  isWorkingDay: boolean;
}

export interface AgendaEntry {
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
}

export interface AgendaScheduleBlock {
  id: string;
  blockType: 'VACATION' | 'DAY_OFF' | 'TRAINING' | 'LUNCH' | 'MEETING';
  reason?: string | null;
  professionalId: string;
  date: string;
  startTime: string;
  endTime: string;
  appliesToAllProfessionals: boolean;
}

export interface DailyAgendaBoard {
  date: string;
  weekday: string;
  startHour: string;
  endHour: string;
  professionals: AgendaProfessional[];
  appointments: AgendaEntry[];
  scheduleBlocks: AgendaScheduleBlock[];
}

export interface AgendaRangeProfessional {
  id: string;
  name: string;
  workDays: string[];
  workStartTime: string;
  workEndTime: string;
  breakStartTime?: string | null;
  breakEndTime?: string | null;
}

export interface AgendaRangeBoard {
  startDate: string;
  endDate: string;
  startHour: string;
  endHour: string;
  professionals: AgendaRangeProfessional[];
  appointments: AgendaEntry[];
  scheduleBlocks: AgendaScheduleBlock[];
}
