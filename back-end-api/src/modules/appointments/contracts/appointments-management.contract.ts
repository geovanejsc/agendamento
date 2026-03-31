import { PaginationInput, PaginatedResult } from '../../../shared/types/pagination.types';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import {
  AgendaRangeBoard,
  AppointmentAvailabilitySlot,
  AppointmentCustomerOption,
  DailyAgendaBoard,
  AppointmentProfessionalOption,
  AppointmentRecord,
  AppointmentServiceOption,
  CreateAppointmentInput,
  UpdateAppointmentInput,
  UpdateAppointmentStatusInput,
} from './appointments.types';

export interface AppointmentsManagementContract {
  listAppointments(
    currentUser: AuthenticatedUser,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<AppointmentRecord>>;
  getDailyAgenda(
    currentUser: AuthenticatedUser,
    date: string,
    professionalId?: string,
  ): Promise<DailyAgendaBoard>;
  getAgendaRange(
    currentUser: AuthenticatedUser,
    startDate: string,
    endDate: string,
    professionalId?: string,
  ): Promise<AgendaRangeBoard>;
  searchCustomers(
    currentUser: AuthenticatedUser,
    search?: string,
    limit?: number,
  ): Promise<AppointmentCustomerOption[]>;
  listActiveServices(currentUser: AuthenticatedUser): Promise<AppointmentServiceOption[]>;
  listProfessionalsByService(
    currentUser: AuthenticatedUser,
    serviceId: string,
  ): Promise<AppointmentProfessionalOption[]>;
  listAvailability(
    currentUser: AuthenticatedUser,
    serviceId: string,
    professionalId: string,
    appointmentDate: string,
  ): Promise<AppointmentAvailabilitySlot[]>;
  createAppointment(
    currentUser: AuthenticatedUser,
    input: CreateAppointmentInput,
  ): Promise<AppointmentRecord>;
  updateAppointment(
    currentUser: AuthenticatedUser,
    appointmentId: string,
    input: UpdateAppointmentInput,
  ): Promise<AppointmentRecord>;
  updateAppointmentStatus(
    currentUser: AuthenticatedUser,
    appointmentId: string,
    input: UpdateAppointmentStatusInput,
  ): Promise<AppointmentRecord>;
}
