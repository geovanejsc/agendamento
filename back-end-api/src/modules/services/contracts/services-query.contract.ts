import { ActiveServiceSummary, ServiceRecord } from './services.types';

export interface ServicesQueryContract {
  listActiveByTenantId(tenantId: string): Promise<ActiveServiceSummary[]>;
  findActiveByIds(tenantId: string, serviceIds: string[]): Promise<ServiceRecord[]>;
}
