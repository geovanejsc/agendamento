import { PaginationInput, PaginatedResult } from '../../../shared/types/pagination.types';
import {
  ActiveServiceSummary,
  CreateTenantServiceInput,
  ServiceRecord,
  UpdateTenantServiceInput,
} from './services.types';

export interface ServicesRepositoryPort {
  create(tenantId: string, input: CreateTenantServiceInput): Promise<ServiceRecord>;
  findByIdAndTenantId(serviceId: string, tenantId: string): Promise<ServiceRecord | null>;
  findByName(tenantId: string, name: string): Promise<ServiceRecord | null>;
  findManyByTenantId(
    tenantId: string,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<ServiceRecord>>;
  findActiveByTenantId(tenantId: string): Promise<ActiveServiceSummary[]>;
  findActiveByIds(tenantId: string, serviceIds: string[]): Promise<ServiceRecord[]>;
  updateByIdAndTenantId(
    serviceId: string,
    tenantId: string,
    input: UpdateTenantServiceInput,
  ): Promise<ServiceRecord>;
}
