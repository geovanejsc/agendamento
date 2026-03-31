import { PaginatedResult } from '../../../shared/types/pagination.types';

export type CustomerRecord = {
  id: string;
  tenantId: string;
  name: string;
  phone: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateCustomerInput = {
  name: string;
  phone: string;
  notes?: string | null;
};

export type UpdateCustomerInput = Partial<CreateCustomerInput>;

export type CustomersList = PaginatedResult<CustomerRecord>;
