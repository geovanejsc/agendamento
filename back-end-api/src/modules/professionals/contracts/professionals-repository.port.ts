import { PaginatedResult, PaginationInput } from '../../../shared/types/pagination.types';
import {
  CreateProfessionalInput,
  ProfessionalRecord,
  UpdateProfessionalInput,
} from './professionals.types';

export interface ProfessionalsRepositoryPort {
  create(tenantId: string, input: CreateProfessionalInput): Promise<ProfessionalRecord>;
  findByIdAndTenantId(professionalId: string, tenantId: string): Promise<ProfessionalRecord | null>;
  listActiveByTenantId(tenantId: string): Promise<ProfessionalRecord[]>;
  listActiveByServiceId(tenantId: string, serviceId: string): Promise<ProfessionalRecord[]>;
  findActiveByIdAndServiceId(
    tenantId: string,
    professionalId: string,
    serviceId: string,
  ): Promise<ProfessionalRecord | null>;
  findManyByTenantId(
    tenantId: string,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<ProfessionalRecord>>;
  updateByIdAndTenantId(
    professionalId: string,
    tenantId: string,
    input: UpdateProfessionalInput,
  ): Promise<ProfessionalRecord>;
}
