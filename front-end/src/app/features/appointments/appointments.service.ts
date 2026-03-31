import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiClientService, ApiListPayload, ListResult } from '@/app/core/http/api-client.service';
import { EntityMapper, toListResult } from '@/app/core/http/entity-mapper';
import {
  AgendaRangeBoard,
  AppointmentApi,
  AppointmentAvailabilitySlot,
  AppointmentCustomerOption,
  AppointmentEntity,
  AppointmentProfessionalOption,
  AppointmentServiceOption,
  CreateAppointmentDto,
  DailyAgendaBoard,
  ListAppointmentsParams,
  UpdateAppointmentDto,
  UpdateAppointmentStatusDto,
} from './appointments.model';

@Injectable({ providedIn: 'root' })
export class AppointmentsService implements EntityMapper<AppointmentApi, AppointmentEntity> {
  private readonly api = inject(ApiClientService);

  list(params: ListAppointmentsParams = {}): Observable<ListResult<AppointmentEntity>> {
    return this.api
      .get<ApiListPayload<AppointmentApi>>('/appointments', {
        params: {
          page: params.page ?? 1,
          pageSize: params.pageSize ?? 10,
        },
      })
      .pipe(map((response) => toListResult(response, (item) => this.toEntity(item))));
  }

  getDailyAgenda(date: string, professionalId?: string): Observable<DailyAgendaBoard> {
    return this.api.get<DailyAgendaBoard>('/appointments/daily-agenda', {
      params: {
        date,
        ...(professionalId ? { professionalId } : {}),
      },
    });
  }

  getAgendaRange(
    startDate: string,
    endDate: string,
    professionalId?: string,
  ): Observable<AgendaRangeBoard> {
    return this.api.get<AgendaRangeBoard>('/appointments/agenda-range', {
      params: {
        startDate,
        endDate,
        ...(professionalId ? { professionalId } : {}),
      },
    });
  }

  searchCustomers(search: string, limit = 10): Observable<AppointmentCustomerOption[]> {
    return this.api.get<AppointmentCustomerOption[]>('/appointments/customers', {
      params: {
        search,
        limit,
      },
    });
  }

  listActiveServices(): Observable<AppointmentServiceOption[]> {
    return this.api.get<AppointmentServiceOption[]>('/appointments/services');
  }

  listProfessionalsByService(serviceId: string): Observable<AppointmentProfessionalOption[]> {
    return this.api.get<AppointmentProfessionalOption[]>(
      `/appointments/services/${serviceId}/professionals`,
    );
  }

  listAvailability(
    serviceId: string,
    professionalId: string,
    appointmentDate: string,
  ): Observable<AppointmentAvailabilitySlot[]> {
    return this.api.get<AppointmentAvailabilitySlot[]>('/appointments/availability', {
      params: {
        serviceId,
        professionalId,
        appointmentDate,
      },
    });
  }

  create(dto: CreateAppointmentDto): Observable<AppointmentEntity> {
    return this.api
      .post<AppointmentApi, CreateAppointmentDto>('/appointments', dto)
      .pipe(map((item) => this.toEntity(item)));
  }

  update(dto: UpdateAppointmentDto): Observable<AppointmentEntity> {
    return this.api
      .patch<AppointmentApi, CreateAppointmentDto>(`/appointments/${dto.id}`, {
        customerId: dto.customerId,
        serviceId: dto.serviceId,
        professionalId: dto.professionalId,
        appointmentDate: dto.appointmentDate,
        startTime: dto.startTime,
      })
      .pipe(map((item) => this.toEntity(item)));
  }

  updateStatus(dto: UpdateAppointmentStatusDto): Observable<AppointmentEntity> {
    return this.api
      .patch<AppointmentApi, { status: UpdateAppointmentStatusDto['status'] }>(
        `/appointments/${dto.id}/status`,
        { status: dto.status },
      )
      .pipe(map((item) => this.toEntity(item)));
  }

  toEntity(data: AppointmentApi): AppointmentEntity {
    return {
      ...data,
      createdAt: data.createdAt instanceof Date ? data.createdAt : new Date(data.createdAt),
      updatedAt: data.updatedAt instanceof Date ? data.updatedAt : new Date(data.updatedAt),
    };
  }
}
