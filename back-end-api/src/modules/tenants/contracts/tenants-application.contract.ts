import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { RegisterTenantDto } from '../presentation/dto/register-tenant.dto';
import { UpdateTenantProfileDto } from '../presentation/dto/update-tenant-profile.dto';
import { TenantDetails } from './tenants.types';

export interface TenantsApplicationContract {
  registerInitialTenant(
    input: RegisterTenantDto,
  ): Promise<{ message: string; tenant: unknown; adminUser: unknown }>;
  getMyTenant(currentUser: AuthenticatedUser): Promise<TenantDetails>;
  updateMyTenant(
    currentUser: AuthenticatedUser,
    input: UpdateTenantProfileDto,
  ): Promise<TenantDetails>;
}
