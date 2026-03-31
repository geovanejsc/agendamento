import { Body, Controller, Inject, Post } from '@nestjs/common';
import { CurrentUser } from '../../../shared/decorators/current-user.decorator';
import { Public } from '../../../shared/decorators/public.decorator';
import { AuthApplicationContract } from '../contracts/auth-application.contract';
import { AUTH_APPLICATION_CONTRACT } from '../contracts/auth.tokens';
import { AuthenticatedUser } from '../contracts/auth.types';
import { CompleteInviteDto } from './dto/complete-invite.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Controller('auth')
export class AuthController {
  constructor(
    @Inject(AUTH_APPLICATION_CONTRACT)
    private readonly authApplication: AuthApplicationContract,
  ) {}

  @Public()
  @Post('register')
  async register(@Body() body: RegisterDto) {
    return this.authApplication.register(body);
  }

  @Public()
  @Post('login')
  async login(@Body() body: LoginDto) {
    return this.authApplication.login(body);
  }

  @Public()
  @Post('forgot-password')
  async forgotPassword(@Body() body: ForgotPasswordDto) {
    return this.authApplication.forgotPassword(body);
  }

  @Post('complete-invite')
  async completeInvite(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() body: CompleteInviteDto,
  ) {
    return this.authApplication.completeInvite(currentUser, body);
  }

  @Post('reset-password')
  async resetPassword(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() body: ResetPasswordDto,
  ) {
    return this.authApplication.resetPassword(currentUser, body);
  }
}
