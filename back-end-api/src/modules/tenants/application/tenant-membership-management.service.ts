import { Inject, Injectable } from '@nestjs/common';
import { TenantMembershipManagementContract } from '../contracts/tenant-membership-management.contract';
import { TenantsRepositoryPort } from '../contracts/tenants-repository.port';
import { TENANTS_REPOSITORY } from '../contracts/tenants.tokens';

@Injectable()
export class TenantMembershipManagementService
  implements TenantMembershipManagementContract
{
  constructor(
    @Inject(TENANTS_REPOSITORY)
    private readonly tenantsRepository: TenantsRepositoryPort,
  ) {}

  async addUserToTenant(
    tenantId: string,
    userId: string,
    role: string,
  ) {
    return this.tenantsRepository.createMembership({
      tenantId,
      userId,
      role,
    });
  }
}
