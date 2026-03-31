import { PaginatedResult } from '../../../shared/types/pagination.types';

export type ServiceStatus = 'ACTIVE' | 'INACTIVE';

export type ServiceRecord = {
  id: string;
  tenantId: string;
  name: string;
  durationInMinutes: number;
  priceInCents: number;
  status: ServiceStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type ActiveServiceSummary = {
  id: string;
  name: string;
};

export type CreateTenantServiceInput = {
  name: string;
  durationInMinutes: number;
  priceInCents: number;
  status: ServiceStatus;
};

export type UpdateTenantServiceInput = Partial<CreateTenantServiceInput>;

export type TenantServicesList = PaginatedResult<ServiceRecord>;
