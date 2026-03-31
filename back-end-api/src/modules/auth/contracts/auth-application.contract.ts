import { AuthenticatedUser } from './auth.types';
import { CompleteInviteDto } from '../presentation/dto/complete-invite.dto';
import { ForgotPasswordDto } from '../presentation/dto/forgot-password.dto';
import { LoginDto } from '../presentation/dto/login.dto';
import { RegisterDto } from '../presentation/dto/register.dto';
import { ResetPasswordDto } from '../presentation/dto/reset-password.dto';

export interface AuthApplicationContract {
  register(input: RegisterDto): Promise<{ message: string; user: unknown }>;
  login(input: LoginDto): Promise<unknown>;
  forgotPassword(input: ForgotPasswordDto): Promise<{ message: string }>;
  completeInvite(
    currentUser: AuthenticatedUser,
    input: CompleteInviteDto,
  ): Promise<{ message: string }>;
  resetPassword(
    currentUser: AuthenticatedUser,
    input: ResetPasswordDto,
  ): Promise<{ message: string }>;
}
