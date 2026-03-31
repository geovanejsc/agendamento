import { Inject, Injectable } from '@nestjs/common';
import { AuthProviderPort } from '../contracts/auth-provider.port';
import { AuthUserOnboardingContract } from '../contracts/auth-user-onboarding.contract';
import { AUTH_PROVIDER } from '../contracts/auth.tokens';
import { RegisterDto } from '../presentation/dto/register.dto';

@Injectable()
export class AuthUserOnboardingService implements AuthUserOnboardingContract {
  constructor(
    @Inject(AUTH_PROVIDER)
    private readonly authProvider: AuthProviderPort,
  ) {}

  async createInvitedUser(input: RegisterDto) {
    return this.authProvider.register(input);
  }

  async createMagicLinkUser(input: RegisterDto) {
    return this.authProvider.registerWithMagicLink(input);
  }
}
