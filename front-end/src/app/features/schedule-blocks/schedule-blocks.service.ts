import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiClientService, ApiListPayload, ListResult } from '@/app/core/http/api-client.service';
import { EntityMapper, toListResult } from '@/app/core/http/entity-mapper';
import {
  ActiveProfessionalOption,
  CreateScheduleBlockDto,
  ListScheduleBlocksParams,
  ScheduleBlockApi,
  ScheduleBlockEntity,
  UpdateScheduleBlockDto,
} from './schedule-blocks.model';

@Injectable({ providedIn: 'root' })
export class ScheduleBlocksService
  implements EntityMapper<ScheduleBlockApi, ScheduleBlockEntity>
{
  private readonly api = inject(ApiClientService);

  list(params: ListScheduleBlocksParams = {}): Observable<ListResult<ScheduleBlockEntity>> {
    return this.api
      .get<ApiListPayload<ScheduleBlockApi>>('/schedule-blocks', {
        params: {
          page: params.page ?? 1,
          pageSize: params.pageSize ?? 10,
        },
      })
      .pipe(map((response) => toListResult(response, (item) => this.toEntity(item))));
  }

  listProfessionals(): Observable<ActiveProfessionalOption[]> {
    return this.api.get<ActiveProfessionalOption[]>('/schedule-blocks/professionals');
  }

  create(dto: CreateScheduleBlockDto): Observable<ScheduleBlockEntity> {
    return this.api
      .post<ScheduleBlockApi, CreateScheduleBlockDto>('/schedule-blocks', dto)
      .pipe(map((item) => this.toEntity(item)));
  }

  update(dto: UpdateScheduleBlockDto): Observable<ScheduleBlockEntity> {
    return this.api
      .patch<ScheduleBlockApi, CreateScheduleBlockDto>(`/schedule-blocks/${dto.id}`, {
        professionalIds: dto.professionalIds,
        appliesToAllProfessionals: dto.appliesToAllProfessionals,
        blockType: dto.blockType,
        isRecurringWeekly: dto.isRecurringWeekly,
        recurrenceDays: dto.recurrenceDays,
        startDate: dto.startDate,
        endDate: dto.endDate ?? null,
        startTime: dto.startTime ?? null,
        endTime: dto.endTime ?? null,
        reason: dto.reason ?? null,
      })
      .pipe(map((item) => this.toEntity(item)));
  }

  delete(id: string): Observable<{ ok: boolean }> {
    return this.api.delete<{ ok: boolean }>(`/schedule-blocks/${id}`);
  }

  toEntity(data: ScheduleBlockApi): ScheduleBlockEntity {
    return {
      ...data,
      createdAt: data.createdAt instanceof Date ? data.createdAt : new Date(data.createdAt),
      updatedAt: data.updatedAt instanceof Date ? data.updatedAt : new Date(data.updatedAt),
    };
  }
}
