export type AuthenticatedTenantContext = {
  tenantId: string;
  tenantRole: string;
};

export interface TenantContextResolverContract {
  resolveByUserId(userId: string): Promise<AuthenticatedTenantContext>;
}
