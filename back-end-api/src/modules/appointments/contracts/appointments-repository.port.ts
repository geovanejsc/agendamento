import { PaginatedResult, PaginationInput } from '../../../shared/types/pagination.types';
import {
  AppointmentOverlapRecord,
  AppointmentRecord,
  CreateAppointmentInput,
  DailyAgendaEntry,
  UpdateAppointmentInput,
  UpdateAppointmentStatusInput,
} from './appointments.types';

export interface AppointmentsRepositoryPort {
  create(tenantId: string, input: CreateAppointmentInput & { endTime: string }): Promise<AppointmentRecord>;
  findManyByTenantId(
    tenantId: string,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<AppointmentRecord>>;
  listByDate(
    tenantId: string,
    appointmentDate: string,
    professionalId?: string,
  ): Promise<DailyAgendaEntry[]>;
  listByDateRange(
    tenantId: string,
    startDate: string,
    endDate: string,
    professionalId?: string,
  ): Promise<DailyAgendaEntry[]>;
  findByIdAndTenantId(
    appointmentId: string,
    tenantId: string,
  ): Promise<AppointmentRecord | null>;
  updateStatusByIdAndTenantId(
    appointmentId: string,
    tenantId: string,
    input: UpdateAppointmentStatusInput,
  ): Promise<AppointmentRecord>;
  updateByIdAndTenantId(
    appointmentId: string,
    tenantId: string,
    input: UpdateAppointmentInput & { endTime: string },
  ): Promise<AppointmentRecord>;
  findProfessionalOverlaps(
    tenantId: string,
    professionalId: string,
    appointmentDate: string,
    startTime: string,
    endTime: string,
  ): Promise<AppointmentOverlapRecord[]>;
  findCustomerOverlaps(
    tenantId: string,
    customerId: string,
    appointmentDate: string,
    startTime: string,
    endTime: string,
  ): Promise<AppointmentOverlapRecord[]>;
  listProfessionalAppointmentsForDate(
    tenantId: string,
    professionalId: string,
    appointmentDate: string,
  ): Promise<AppointmentOverlapRecord[]>;
}
