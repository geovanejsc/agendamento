import { PaginatedResult } from '../../../shared/types/pagination.types';

export type ProfessionalStatus = 'ACTIVE' | 'INACTIVE';

export type Weekday =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY';

export type ProfessionalSpecialtyRecord = {
  serviceId: string;
  serviceName: string;
};

export type ProfessionalRecord = {
  id: string;
  tenantId: string;
  name: string;
  workDays: Weekday[];
  workStartTime: string;
  workEndTime: string;
  breakStartTime?: string | null;
  breakEndTime?: string | null;
  status: ProfessionalStatus;
  specialties: ProfessionalSpecialtyRecord[];
  createdAt: Date;
  updatedAt: Date;
};

export type CreateProfessionalInput = {
  name: string;
  serviceIds: string[];
  workDays: Weekday[];
  workStartTime: string;
  workEndTime: string;
  breakStartTime?: string | null;
  breakEndTime?: string | null;
  status: ProfessionalStatus;
};

export type UpdateProfessionalInput = Partial<CreateProfessionalInput>;

export type ProfessionalsList = PaginatedResult<ProfessionalRecord>;
