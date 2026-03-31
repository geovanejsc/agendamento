import { SetMetadata } from '@nestjs/common';
import { ALLOW_INACTIVE_TENANT_ACCESS } from '../constants/request.constants';

export const AllowInactiveTenantAccess = () =>
  SetMetadata(ALLOW_INACTIVE_TENANT_ACCESS, true);
