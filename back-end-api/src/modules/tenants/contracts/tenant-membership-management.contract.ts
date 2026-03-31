import { TenantMembership } from './tenants.types';

export interface TenantMembershipManagementContract {
  addUserToTenant(
    tenantId: string,
    userId: string,
    role: string,
  ): Promise<TenantMembership>;
}
