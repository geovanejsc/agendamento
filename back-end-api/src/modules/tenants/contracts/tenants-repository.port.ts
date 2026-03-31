import {
  CreateTenantInput,
  CreateTenantMembershipInput,
  RoleDefinition,
  TenantMembership,
  TenantProfile,
  TenantWithMembership,
  UpdateTenantProfileInput,
} from './tenants.types';

export interface TenantsRepositoryPort {
  createTenant(input: CreateTenantInput): Promise<TenantProfile>;
  findById(id: string): Promise<TenantProfile | null>;
  findByDocument(document: string): Promise<TenantProfile | null>;
  createMembership(input: CreateTenantMembershipInput): Promise<TenantMembership>;
  findPrimaryTenantByUserId(userId: string): Promise<TenantWithMembership | null>;
  listAssignableRoles(): Promise<RoleDefinition[]>;
  findRoleByCode(code: string): Promise<RoleDefinition | null>;
  updateTenantById(id: string, input: UpdateTenantProfileInput): Promise<TenantProfile>;
}
