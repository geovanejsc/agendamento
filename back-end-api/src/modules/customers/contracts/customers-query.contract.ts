import { CustomerRecord } from './customers.types';

export interface CustomersQueryContract {
  searchByTenantId(tenantId: string, search?: string, limit?: number): Promise<CustomerRecord[]>;
  findByIdAndTenantId(customerId: string, tenantId: string): Promise<CustomerRecord | null>;
}
