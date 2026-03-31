import { Injectable } from '@nestjs/common';
import { SupabaseAuthService } from '../../../infrastructure/supabase/supabase.service';
import { AuthProviderPort } from '../contracts/auth-provider.port';
import {
  AuthTokenPayload,
  AuthUser,
  LoginInput,
  LoginResult,
  RegisterAuthUserInput,
} from '../contracts/auth.types';

@Injectable()
export class SupabaseAuthProviderAdapter implements AuthProviderPort {
  constructor(private readonly supabaseAuthService: SupabaseAuthService) {}

  register(input: RegisterAuthUserInput): Promise<AuthUser> {
    return this.supabaseAuthService.register(input);
  }

  registerWithPassword(
    input: RegisterAuthUserInput & { password: string },
  ): Promise<AuthUser> {
    return this.supabaseAuthService.registerWithPassword(input);
  }

  registerWithMagicLink(input: RegisterAuthUserInput): Promise<AuthUser> {
    return this.supabaseAuthService.registerWithMagicLink(input);
  }

  deleteUser(userId: string): Promise<void> {
    return this.supabaseAuthService.deleteUser(userId);
  }

  login(input: LoginInput): Promise<LoginResult> {
    return this.supabaseAuthService.login(input.email, input.password);
  }

  sendPasswordSetupEmail(email: string): Promise<void> {
    return this.supabaseAuthService.sendPasswordSetupEmail(email);
  }

  sendPasswordResetEmail(email: string): Promise<void> {
    return this.supabaseAuthService.sendPasswordResetEmail(email);
  }

  resetPassword(userId: string, password: string): Promise<void> {
    return this.supabaseAuthService.resetPassword(userId, password);
  }

  verifyAccessToken(token: string): Promise<AuthTokenPayload> {
    return this.supabaseAuthService.verifyAccessToken(token);
  }
}
