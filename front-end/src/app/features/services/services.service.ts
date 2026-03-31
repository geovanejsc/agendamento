import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiClientService, ApiListPayload, ListResult } from '@/app/core/http/api-client.service';
import { EntityMapper, toListResult } from '@/app/core/http/entity-mapper';
import {
  CreateServiceDto,
  ListServicesParams,
  ServiceApi,
  ServiceEntity,
  UpdateServiceDto,
} from './services.model';

@Injectable({ providedIn: 'root' })
export class ServicesService implements EntityMapper<ServiceApi, ServiceEntity> {
  private readonly api = inject(ApiClientService);

  list(params: ListServicesParams = {}): Observable<ListResult<ServiceEntity>> {
    return this.api
      .get<ApiListPayload<ServiceApi>>('/services', {
        params: {
          page: params.page ?? 1,
          pageSize: params.pageSize ?? 10,
        },
      })
      .pipe(map((response) => toListResult(response, (service) => this.toEntity(service))));
  }

  create(dto: CreateServiceDto): Observable<ServiceEntity> {
    return this.api
      .post<ServiceApi, CreateServiceDto>('/services', dto)
      .pipe(map((service) => this.toEntity(service)));
  }

  update(dto: UpdateServiceDto): Observable<ServiceEntity> {
    return this.api
      .patch<ServiceApi, CreateServiceDto>(`/services/${dto.id}`, {
        name: dto.name,
        durationInMinutes: dto.durationInMinutes,
        priceInCents: dto.priceInCents,
        status: dto.status,
      })
      .pipe(map((service) => this.toEntity(service)));
  }

  toEntity(service: ServiceApi): ServiceEntity {
    return {
      ...service,
      createdAt: service.createdAt instanceof Date ? service.createdAt : new Date(service.createdAt),
      updatedAt: service.updatedAt instanceof Date ? service.updatedAt : new Date(service.updatedAt),
    };
  }
}
