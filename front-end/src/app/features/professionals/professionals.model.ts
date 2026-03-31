export type ProfessionalStatus = 'ACTIVE' | 'INACTIVE';
export type Weekday =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY';

export interface ProfessionalSpecialty {
  serviceId: string;
  serviceName: string;
}

export interface ProfessionalEntity {
  id: string;
  name: string;
  workDays: Weekday[];
  workStartTime: string;
  workEndTime: string;
  breakStartTime?: string | null;
  breakEndTime?: string | null;
  status: ProfessionalStatus;
  specialties: ProfessionalSpecialty[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ActiveServiceOption {
  id: string;
  name: string;
}

export interface CreateProfessionalDto {
  name: string;
  serviceIds: string[];
  workDays: Weekday[];
  workStartTime: string;
  workEndTime: string;
  breakStartTime?: string | null;
  breakEndTime?: string | null;
  status: ProfessionalStatus;
}

export interface UpdateProfessionalDto extends CreateProfessionalDto {
  id: string;
}

export interface ListProfessionalsParams {
  page?: number;
  pageSize?: number;
}

export type ProfessionalApi = {
  id: string;
  name: string;
  workDays: Weekday[];
  workStartTime: string;
  workEndTime: string;
  breakStartTime?: string | null;
  breakEndTime?: string | null;
  status: ProfessionalStatus;
  specialties: ProfessionalSpecialty[];
  createdAt: string | Date;
  updatedAt: string | Date;
};

export const WEEKDAY_OPTIONS: { label: string; value: Weekday }[] = [
  { label: 'Segunda', value: 'MONDAY' },
  { label: 'Terça', value: 'TUESDAY' },
  { label: 'Quarta', value: 'WEDNESDAY' },
  { label: 'Quinta', value: 'THURSDAY' },
  { label: 'Sexta', value: 'FRIDAY' },
  { label: 'Sábado', value: 'SATURDAY' },
  { label: 'Domingo', value: 'SUNDAY' },
];
