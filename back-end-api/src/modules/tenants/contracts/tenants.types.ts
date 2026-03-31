import {
  TenantDocumentType,
  TenantStatus,
} from '@prisma/client';

export type RoleDefinition = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  isSystem: boolean;
  isAssignable: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type TenantProfile = {
  id: string;
  name: string;
  document: string;
  documentType: TenantDocumentType;
  phone: string;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  zipcode?: string | null;
  country?: string | null;
  status: TenantStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type TenantMembership = {
  id: string;
  tenantId: string;
  userId: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateTenantInput = {
  name: string;
  document: string;
  documentType: TenantDocumentType;
  phone: string;
};

export type UpdateTenantProfileInput = {
  name?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipcode?: string;
  country?: string;
};

export type CreateTenantMembershipInput = {
  tenantId: string;
  userId: string;
  role?: string;
};

export type TenantWithMembership = {
  tenant: TenantProfile;
  membership: TenantMembership;
};

export type TenantDetails = TenantWithMembership & {
  adminEmail: string;
};
