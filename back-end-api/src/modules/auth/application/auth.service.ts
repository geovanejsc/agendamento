import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthApplicationContract } from '../contracts/auth-application.contract';
import { AuthProviderPort } from '../contracts/auth-provider.port';
import { AUTH_PROVIDER } from '../contracts/auth.tokens';
import { AuthenticatedUser } from '../contracts/auth.types';
import { CompleteInviteDto } from '../presentation/dto/complete-invite.dto';
import { ForgotPasswordDto } from '../presentation/dto/forgot-password.dto';
import { LoginDto } from '../presentation/dto/login.dto';
import { RegisterDto } from '../presentation/dto/register.dto';
import { ResetPasswordDto } from '../presentation/dto/reset-password.dto';
import {
  USERS_MANAGEMENT_CONTRACT,
  USERS_QUERY_SERVICE,
} from '../../users/contracts/users.tokens';
import { UsersManagementContract } from '../../users/contracts/users-management.contract';
import { UsersQueryService } from '../../users/contracts/users-query.service';
import { toUserProfileResponse } from '../../users/contracts/users.mapper';

@Injectable()
export class AuthService implements AuthApplicationContract {
  constructor(
    @Inject(AUTH_PROVIDER)
    private readonly authProvider: AuthProviderPort,
    @Inject(USERS_QUERY_SERVICE)
    private readonly usersQueryService: UsersQueryService,
    @Inject(USERS_MANAGEMENT_CONTRACT)
    private readonly usersManagementContract: UsersManagementContract,
  ) {}

  async register(input: RegisterDto) {
    const authUser = await this.authProvider.register(input);
    const user = await this.usersManagementContract.createProfile({
      id: authUser.authUserId,
      email: authUser.email,
      name: input.name,
    });

    return {
      message: 'Usuario criado com sucesso. Enviamos um email para definir a senha.',
      user: toUserProfileResponse(user),
    };
  }

  async login(input: LoginDto) {
    const session = await this.authProvider.login(input);
    const user = await this.usersQueryService.findByEmail(input.email);

    if (!user) {
      throw new UnauthorizedException({
        code: 'USER_PROFILE_NOT_FOUND',
        message: 'Perfil do usuario nao encontrado.',
      });
    }

    return {
      user: toUserProfileResponse(user),
      session,
    };
  }

  async forgotPassword(input: ForgotPasswordDto) {
    await this.authProvider.sendPasswordResetEmail(input.email);

    return {
      message: 'Se o email existir, a instrucao de recuperacao foi enviada.',
    };
  }

  async completeInvite(
    currentUser: AuthenticatedUser,
    input: CompleteInviteDto,
  ) {
    this.ensurePasswordsMatch(input.password, input.confirmPassword);
    await this.ensureUserExists(currentUser.sub);
    await this.authProvider.resetPassword(currentUser.sub, input.password);

    return {
      message: 'Senha definida com sucesso. O acesso do usuario foi liberado.',
    };
  }

  async resetPassword(
    currentUser: AuthenticatedUser,
    input: ResetPasswordDto,
  ) {
    await this.ensureUserExists(currentUser.sub);
    await this.authProvider.resetPassword(currentUser.sub, input.password);

    return {
      message: 'Senha redefinida com sucesso.',
    };
  }

  private async ensureUserExists(userId: string) {
    const user = await this.usersQueryService.findById(userId).catch(() => null);

    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'Usuario nao encontrado.',
      });
    }

    return user;
  }

  private ensurePasswordsMatch(password: string, confirmPassword: string) {
    if (password !== confirmPassword) {
      throw new BadRequestException({
        code: 'PASSWORD_CONFIRMATION_MISMATCH',
        message: 'A confirmacao de senha nao confere.',
      });
    }
  }
}
