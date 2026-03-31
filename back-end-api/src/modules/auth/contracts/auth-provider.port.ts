import {
  AuthTokenPayload,
  AuthUser,
  LoginInput,
  LoginResult,
  RegisterAuthUserInput,
} from './auth.types';

export interface AuthProviderPort {
  register(input: RegisterAuthUserInput): Promise<AuthUser>;
  registerWithPassword(
    input: RegisterAuthUserInput & { password: string },
  ): Promise<AuthUser>;
  registerWithMagicLink(input: RegisterAuthUserInput): Promise<AuthUser>;
  deleteUser(userId: string): Promise<void>;
  login(input: LoginInput): Promise<LoginResult>;
  sendPasswordSetupEmail(email: string): Promise<void>;
  sendPasswordResetEmail(email: string): Promise<void>;
  resetPassword(userId: string, password: string): Promise<void>;
  verifyAccessToken(token: string): Promise<AuthTokenPayload>;
}
