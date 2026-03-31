export type ServiceStatus = 'ACTIVE' | 'INACTIVE';

export interface ServiceEntity {
  id: string;
  name: string;
  durationInMinutes: number;
  priceInCents: number;
  status: ServiceStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateServiceDto {
  name: string;
  durationInMinutes: number;
  priceInCents: number;
  status: ServiceStatus;
}

export interface UpdateServiceDto extends CreateServiceDto {
  id: string;
}

export interface ListServicesParams {
  page?: number;
  pageSize?: number;
}

export type ServiceApi = {
  id: string;
  name: string;
  durationInMinutes: number;
  priceInCents: number;
  status: ServiceStatus;
  createdAt: string | Date;
  updatedAt: string | Date;
};
