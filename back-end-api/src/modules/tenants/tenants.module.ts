import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { UsersModule } from '../users/users.module';
import { TenantMembershipManagementService } from './application/tenant-membership-management.service';
import { TenantsService } from './application/tenants.service';
import { PrismaTenantsRepository } from './infrastructure/prisma-tenants.repository';
import { TenantsController } from './presentation/tenants.controller';
import {
  TENANT_CONTEXT_RESOLVER,
  TENANT_MEMBERSHIP_MANAGEMENT,
  TENANTS_APPLICATION_CONTRACT,
  TENANTS_REPOSITORY,
} from './contracts/tenants.tokens';

@Module({
  imports: [forwardRef(() => AuthModule), UsersModule, SubscriptionsModule],
  controllers: [TenantsController],
  providers: [
    TenantsService,
    TenantMembershipManagementService,
    PrismaTenantsRepository,
    {
      provide: TENANTS_REPOSITORY,
      useExisting: PrismaTenantsRepository,
    },
    {
      provide: TENANTS_APPLICATION_CONTRACT,
      useExisting: TenantsService,
    },
    {
      provide: TENANT_CONTEXT_RESOLVER,
      useExisting: TenantsService,
    },
    {
      provide: TENANT_MEMBERSHIP_MANAGEMENT,
      useExisting: TenantMembershipManagementService,
    },
  ],
  exports: [
    TENANTS_APPLICATION_CONTRACT,
    TENANT_CONTEXT_RESOLVER,
    TENANT_MEMBERSHIP_MANAGEMENT,
  ],
})
export class TenantsModule {}
