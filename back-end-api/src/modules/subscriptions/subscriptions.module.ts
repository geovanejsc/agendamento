import { Module } from '@nestjs/common';
import { SubscriptionsService } from './application/subscriptions.service';
import {
  BILLING_CUSTOMER_PROVIDER,
  SUBSCRIPTIONS_APPLICATION_CONTRACT,
  SUBSCRIPTIONS_REPOSITORY,
  TENANT_ACCESS_RESOLVER,
  TENANT_SUBSCRIPTION_MANAGEMENT,
} from './contracts/subscriptions.tokens';
import { PrismaSubscriptionsRepository } from './infrastructure/prisma-subscriptions.repository';
import { StripeBillingCustomerProviderAdapter } from './infrastructure/stripe-billing-customer-provider.adapter';
import { SubscriptionsController } from './presentation/subscriptions.controller';

@Module({
  controllers: [SubscriptionsController],
  providers: [
    SubscriptionsService,
    PrismaSubscriptionsRepository,
    StripeBillingCustomerProviderAdapter,
    {
      provide: SUBSCRIPTIONS_REPOSITORY,
      useExisting: PrismaSubscriptionsRepository,
    },
    {
      provide: BILLING_CUSTOMER_PROVIDER,
      useExisting: StripeBillingCustomerProviderAdapter,
    },
    {
      provide: TENANT_SUBSCRIPTION_MANAGEMENT,
      useExisting: SubscriptionsService,
    },
    {
      provide: TENANT_ACCESS_RESOLVER,
      useExisting: SubscriptionsService,
    },
    {
      provide: SUBSCRIPTIONS_APPLICATION_CONTRACT,
      useExisting: SubscriptionsService,
    },
  ],
  exports: [
    TENANT_SUBSCRIPTION_MANAGEMENT,
    TENANT_ACCESS_RESOLVER,
    SUBSCRIPTIONS_APPLICATION_CONTRACT,
  ],
})
export class SubscriptionsModule {}
