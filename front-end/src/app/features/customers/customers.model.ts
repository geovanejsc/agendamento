export interface CustomerEntity {
  id: string;
  name: string;
  phone: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCustomerDto {
  name: string;
  phone: string;
  notes?: string | null;
}

export interface UpdateCustomerDto extends CreateCustomerDto {
  id: string;
}

export interface ListCustomersParams {
  page?: number;
  pageSize?: number;
}

export type CustomerApi = {
  id: string;
  name: string;
  phone: string;
  notes: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
};
