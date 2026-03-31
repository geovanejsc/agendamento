import { forwardRef, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { TenantsModule } from '../tenants/tenants.module';
import { UsersModule } from '../users/users.module';
import { AuthService } from './application/auth.service';
import { AuthUserOnboardingService } from './application/auth-user-onboarding.service';
import {
  AUTH_APPLICATION_CONTRACT,
  AUTH_EMAIL_PROVIDER,
  AUTH_PROVIDER,
  AUTH_USER_ONBOARDING_CONTRACT,
} from './contracts/auth.tokens';
import { LoggingAuthEmailProviderAdapter } from './infrastructure/logging-auth-email-provider.adapter';
import { SupabaseAuthProviderAdapter } from './infrastructure/supabase-auth-provider.adapter';
import { AuthController } from './presentation/auth.controller';
import { AuthGuard } from './presentation/guards/auth.guard';

@Module({
  imports: [UsersModule, SubscriptionsModule, forwardRef(() => TenantsModule)],
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthUserOnboardingService,
    SupabaseAuthProviderAdapter,
    LoggingAuthEmailProviderAdapter,
    {
      provide: AUTH_PROVIDER,
      useExisting: SupabaseAuthProviderAdapter,
    },
    {
      provide: AUTH_EMAIL_PROVIDER,
      useExisting: LoggingAuthEmailProviderAdapter,
    },
    {
      provide: AUTH_APPLICATION_CONTRACT,
      useExisting: AuthService,
    },
    {
      provide: AUTH_USER_ONBOARDING_CONTRACT,
      useExisting: AuthUserOnboardingService,
    },
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
  exports: [AUTH_PROVIDER, AUTH_EMAIL_PROVIDER, AUTH_USER_ONBOARDING_CONTRACT],
})
export class AuthModule {}
