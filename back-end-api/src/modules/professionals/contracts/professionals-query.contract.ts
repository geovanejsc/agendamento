import { ProfessionalRecord } from './professionals.types';

export interface ProfessionalsQueryContract {
  listActiveByTenantId(tenantId: string): Promise<ProfessionalRecord[]>;
  listActiveByServiceId(tenantId: string, serviceId: string): Promise<ProfessionalRecord[]>;
  findActiveByIdAndServiceId(
    tenantId: string,
    professionalId: string,
    serviceId: string,
  ): Promise<ProfessionalRecord | null>;
}
