import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiClientService, ApiListPayload, ListResult } from '@/app/core/http/api-client.service';
import { EntityMapper, toListResult } from '@/app/core/http/entity-mapper';
import {
  ActiveServiceOption,
  CreateProfessionalDto,
  ListProfessionalsParams,
  ProfessionalApi,
  ProfessionalEntity,
  UpdateProfessionalDto,
} from './professionals.model';

@Injectable({ providedIn: 'root' })
export class ProfessionalsService implements EntityMapper<ProfessionalApi, ProfessionalEntity> {
  private readonly api = inject(ApiClientService);

  list(params: ListProfessionalsParams = {}): Observable<ListResult<ProfessionalEntity>> {
    return this.api
      .get<ApiListPayload<ProfessionalApi>>('/professionals', {
        params: {
          page: params.page ?? 1,
          pageSize: params.pageSize ?? 10,
        },
      })
      .pipe(map((response) => toListResult(response, (item) => this.toEntity(item))));
  }

  listActiveServices(): Observable<ActiveServiceOption[]> {
    return this.api.get<ActiveServiceOption[]>('/professionals/active-services');
  }

  create(dto: CreateProfessionalDto): Observable<ProfessionalEntity> {
    return this.api
      .post<ProfessionalApi, CreateProfessionalDto>('/professionals', dto)
      .pipe(map((item) => this.toEntity(item)));
  }

  update(dto: UpdateProfessionalDto): Observable<ProfessionalEntity> {
    return this.api
      .patch<ProfessionalApi, CreateProfessionalDto>(`/professionals/${dto.id}`, {
        name: dto.name,
        serviceIds: dto.serviceIds,
        workDays: dto.workDays,
        workStartTime: dto.workStartTime,
        workEndTime: dto.workEndTime,
        breakStartTime: dto.breakStartTime ?? null,
        breakEndTime: dto.breakEndTime ?? null,
        status: dto.status,
      })
      .pipe(map((item) => this.toEntity(item)));
  }

  toEntity(item: ProfessionalApi): ProfessionalEntity {
    return {
      ...item,
      createdAt: item.createdAt instanceof Date ? item.createdAt : new Date(item.createdAt),
      updatedAt: item.updatedAt instanceof Date ? item.updatedAt : new Date(item.updatedAt),
    };
  }
}
