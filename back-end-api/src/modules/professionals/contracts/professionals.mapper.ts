import { ProfessionalRecord } from './professionals.types';

export function toProfessionalResponse(professional: ProfessionalRecord) {
  return {
    id: professional.id,
    name: professional.name,
    workDays: professional.workDays,
    workStartTime: professional.workStartTime,
    workEndTime: professional.workEndTime,
    breakStartTime: professional.breakStartTime,
    breakEndTime: professional.breakEndTime,
    status: professional.status,
    specialties: professional.specialties,
    createdAt: professional.createdAt,
    updatedAt: professional.updatedAt,
  };
}
