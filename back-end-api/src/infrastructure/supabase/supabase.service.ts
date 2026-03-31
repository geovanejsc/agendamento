import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtPayload, verify } from 'jsonwebtoken';
import {
  SUPABASE_ANON_CLIENT,
  SUPABASE_SERVICE_CLIENT,
} from './supabase.constants';

export type AuthenticatedUser = {
  sub: string;
  email: string;
};

export type LoginResult = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
};

@Injectable()
export class SupabaseAuthService {
  private readonly logger = new Logger(SupabaseAuthService.name);

  constructor(
    private readonly configService: ConfigService,
    @Inject(SUPABASE_SERVICE_CLIENT)
    private readonly serviceClient: any,
    @Inject(SUPABASE_ANON_CLIENT)
    private readonly anonClient: any,
  ) {}

  async register(params: {
    email: string;
    name: string;
  }): Promise<{ authUserId: string; email: string }> {
    const redirectTo = this.configService.getOrThrow<string>(
      'app.supabase.inviteRedirectUrl',
    );

    const { data, error } = await this.serviceClient.auth.admin.inviteUserByEmail(
      params.email,
      {
        redirectTo,
        data: {
          name: params.name,
        },
      },
    );

    if (error || !data.user) {
      this.logger.warn(`Supabase invite register failed for ${params.email}`);
      throw new BadRequestException({
        code: 'AUTH_REGISTER_FAILED',
        message: error?.message ?? 'Nao foi possivel registrar o usuario.',
      });
    }

    return {
      authUserId: data.user.id,
      email: data.user.email ?? params.email,
    };
  }

  async registerWithPassword(params: {
    email: string;
    password: string;
    name: string;
  }): Promise<{ authUserId: string; email: string }> {
    const redirectTo = this.configService.getOrThrow<string>(
      'app.supabase.emailRedirectUrl',
    );

    const { data, error } = await this.anonClient.auth.signUp({
      email: params.email,
      password: params.password,
      options: {
        emailRedirectTo: redirectTo,
        data: {
          name: params.name,
        },
      },
    });

    if (error || !data.user) {
      this.logger.warn(`Supabase register with password failed for ${params.email}`);
      console.log(error)
      throw new BadRequestException({
        code: 'AUTH_REGISTER_WITH_PASSWORD_FAILED',
        message: error?.message ?? 'Nao foi possivel registrar o usuario.',
      });
    }

    return {
      authUserId: data.user.id,
      email: data.user.email ?? params.email,
    };
  }

  async registerWithMagicLink(params: {
    email: string;
    name: string;
  }): Promise<{ authUserId: string; email: string }> {
    const { data, error } = await this.serviceClient.auth.admin.createUser({
      email: params.email,
      user_metadata: {
        name: params.name,
      },
      email_confirm: true,
    });

    if (error || !data.user) {
      this.logger.warn(`Supabase magic link user create failed for ${params.email}`);
      throw new BadRequestException({
        code: 'AUTH_MAGIC_LINK_REGISTER_FAILED',
        message: error?.message ?? 'Nao foi possivel registrar o usuario com magic link.',
      });
    }

    const redirectTo = this.configService.getOrThrow<string>(
      'app.supabase.magicLinkRedirectUrl',
    );

    const { error: magicLinkError } = await this.anonClient.auth.signInWithOtp({
      email: params.email,
      options: {
        emailRedirectTo: redirectTo,
        shouldCreateUser: false,
        data: {
          name: params.name,
        },
      },
    });

    if (magicLinkError) {
      this.logger.warn(`Supabase magic link send failed for ${params.email}`);
      await this.serviceClient.auth.admin.deleteUser(data.user.id).catch(() => undefined);
      throw new BadRequestException({
        code: 'AUTH_MAGIC_LINK_EMAIL_FAILED',
        message:
          magicLinkError.message ??
          'Nao foi possivel enviar o magic link para o usuario.',
      });
    }

    return {
      authUserId: data.user.id,
      email: data.user.email ?? params.email,
    };
  }

  async deleteUser(userId: string): Promise<void> {
    const { error } = await this.serviceClient.auth.admin.deleteUser(userId);

    if (error) {
      this.logger.warn(`Supabase delete user failed for ${userId}`);
      throw new BadRequestException({
        code: 'AUTH_DELETE_USER_FAILED',
        message: 'Nao foi possivel desfazer o usuario no provider de autenticacao.',
      });
    }
  }

  async login(email: string, password: string): Promise<LoginResult> {
    const { data, error } = await this.anonClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.session) {
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Email ou senha invalidos.',
      });
    }

    return {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      expiresIn: data.session.expires_in,
      tokenType: data.session.token_type,
    };
  }

  async sendPasswordSetupEmail(email: string): Promise<void> {
    const redirectTo = this.configService.getOrThrow<string>(
      'app.supabase.inviteRedirectUrl',
    );

    const { error } = await this.serviceClient.auth.admin.inviteUserByEmail(email, {
      redirectTo,
    });

    if (error) {
      this.logger.warn(`Supabase password setup email failed for ${email}`);
      throw new BadRequestException({
        code: 'PASSWORD_SETUP_EMAIL_FAILED',
        message: 'Nao foi possivel enviar o email para definir a senha.',
      });
    }
  }

  async sendPasswordResetEmail(email: string): Promise<void> {
    const redirectTo = this.configService.getOrThrow<string>(
      'app.supabase.resetPasswordRedirectUrl',
    );

    const { error } = await this.anonClient.auth.resetPasswordForEmail(email, {
      redirectTo,
    });

    if (error) {
      this.logger.warn(`Supabase forgot password failed for ${email}`);
      throw new BadRequestException({
        code: 'FORGOT_PASSWORD_FAILED',
        message: 'Nao foi possivel iniciar a recuperacao de senha.',
      });
    }
  }

  async resetPassword(userId: string, password: string): Promise<void> {
    const { error } = await this.serviceClient.auth.admin.updateUserById(userId, {
      password,
    });

    if (error) {
      this.logger.warn(`Supabase reset password failed for ${userId}`);
      throw new BadRequestException({
        code: 'RESET_PASSWORD_FAILED',
        message: 'Nao foi possivel redefinir a senha.',
      });
    }
  }

  async verifyAccessToken(token: string): Promise<AuthenticatedUser> {
    const anonResult = await this.anonClient.auth.getUser(token);
    const anonUser = this.extractAuthenticatedUser(anonResult?.data?.user);

    if (anonUser) {
      return anonUser;
    }

    const serviceResult = await this.serviceClient.auth.getUser(token);
    const serviceUser = this.extractAuthenticatedUser(serviceResult?.data?.user);

    if (serviceUser) {
      return serviceUser;
    }

    const jwtUser = this.verifyJwtLocally(token);

    if (jwtUser) {
      return jwtUser;
    }

    this.logger.warn(
      `Supabase token validation failed. anonError=${anonResult?.error?.message ?? 'none'} serviceError=${serviceResult?.error?.message ?? 'none'}`,
    );

    throw new UnauthorizedException({
      code: 'INVALID_TOKEN',
      message: 'Token de acesso invalido.',
    });
  }

  private extractAuthenticatedUser(user: any): AuthenticatedUser | null {
    if (!user?.id || !user?.email) {
      return null;
    }

    return {
      sub: user.id,
      email: user.email,
    };
  }

  private verifyJwtLocally(token: string): AuthenticatedUser | null {
    try {
      const secret = this.configService.getOrThrow<string>('app.supabase.jwtSecret');
      const payload = verify(token, secret) as JwtPayload & { email?: string; sub?: string };

      if (!payload?.sub || !payload?.email) {
        return null;
      }

      return {
        sub: payload.sub,
        email: payload.email,
      };
    } catch (error) {
      this.logger.warn(`Local JWT validation failed: ${(error as Error).message}`);
      return null;
    }
  }
}
