import { PaginationInput, PaginatedResult } from '../../../shared/types/pagination.types';
import { CreateCustomerInput, CustomerRecord, UpdateCustomerInput } from './customers.types';

export interface CustomersRepositoryPort {
  create(tenantId: string, input: CreateCustomerInput): Promise<CustomerRecord>;
  findByIdAndTenantId(customerId: string, tenantId: string): Promise<CustomerRecord | null>;
  searchByTenantId(tenantId: string, search?: string, limit?: number): Promise<CustomerRecord[]>;
  findManyByTenantId(
    tenantId: string,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<CustomerRecord>>;
  updateByIdAndTenantId(
    customerId: string,
    tenantId: string,
    input: UpdateCustomerInput,
  ): Promise<CustomerRecord>;
}
