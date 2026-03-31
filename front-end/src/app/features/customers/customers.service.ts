import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiClientService, ApiListPayload, ListResult } from '@/app/core/http/api-client.service';
import { EntityMapper, toListResult } from '@/app/core/http/entity-mapper';
import {
  CreateCustomerDto,
  CustomerApi,
  CustomerEntity,
  ListCustomersParams,
  UpdateCustomerDto,
} from './customers.model';

@Injectable({ providedIn: 'root' })
export class CustomersService implements EntityMapper<CustomerApi, CustomerEntity> {
  private readonly api = inject(ApiClientService);

  list(params: ListCustomersParams = {}): Observable<ListResult<CustomerEntity>> {
    return this.api
      .get<ApiListPayload<CustomerApi>>('/customers', {
        params: {
          page: params.page ?? 1,
          pageSize: params.pageSize ?? 10,
        },
      })
      .pipe(map((response) => toListResult(response, (customer) => this.toEntity(customer))));
  }

  create(dto: CreateCustomerDto): Observable<CustomerEntity> {
    return this.api
      .post<CustomerApi, CreateCustomerDto>('/customers', dto)
      .pipe(map((customer) => this.toEntity(customer)));
  }

  update(dto: UpdateCustomerDto): Observable<CustomerEntity> {
    return this.api
      .patch<CustomerApi, CreateCustomerDto>(`/customers/${dto.id}`, {
        name: dto.name,
        phone: dto.phone,
        notes: dto.notes ?? null,
      })
      .pipe(map((customer) => this.toEntity(customer)));
  }

  toEntity(customer: CustomerApi): CustomerEntity {
    return {
      ...customer,
      createdAt:
        customer.createdAt instanceof Date ? customer.createdAt : new Date(customer.createdAt),
      updatedAt:
        customer.updatedAt instanceof Date ? customer.updatedAt : new Date(customer.updatedAt),
    };
  }
}
