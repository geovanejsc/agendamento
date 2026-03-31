import { TenantAccessSnapshot } from './subscriptions.types';

export interface TenantAccessResolverContract {
  ensureTenantAccess(tenantId: string): Promise<TenantAccessSnapshot>;
}
