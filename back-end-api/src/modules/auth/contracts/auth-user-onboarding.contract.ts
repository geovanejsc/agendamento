import { AuthUser, RegisterAuthUserInput } from './auth.types';

export interface AuthUserOnboardingContract {
  createInvitedUser(input: RegisterAuthUserInput): Promise<AuthUser>;
  createMagicLinkUser(input: RegisterAuthUserInput): Promise<AuthUser>;
}
