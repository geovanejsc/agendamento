import { TenantDetails, TenantWithMembership } from './tenants.types';

export function toTenantResponse(data: TenantWithMembership | TenantDetails) {
  return {
    id: data.tenant.id,
    name: data.tenant.name,
    document: data.tenant.document,
    documentType: data.tenant.documentType,
    phone: data.tenant.phone,
    address: data.tenant.address ?? null,
    city: data.tenant.city ?? null,
    state: data.tenant.state ?? null,
    zipcode: data.tenant.zipcode ?? null,
    country: data.tenant.country ?? null,
    status: data.tenant.status,
    membershipRole: data.membership.role,
    ...('adminEmail' in data ? { email: data.adminEmail } : {}),
    createdAt: data.tenant.createdAt,
    updatedAt: data.tenant.updatedAt,
  };
}
