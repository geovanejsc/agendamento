import { Body, Controller, Get, Inject, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '../../../shared/decorators/current-user.decorator';
import { Public } from '../../../shared/decorators/public.decorator';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { TENANTS_APPLICATION_CONTRACT } from '../contracts/tenants.tokens';
import { TenantsApplicationContract } from '../contracts/tenants-application.contract';
import { toTenantResponse } from '../contracts/tenants.mapper';
import { RegisterTenantDto } from './dto/register-tenant.dto';
import { UpdateTenantProfileDto } from './dto/update-tenant-profile.dto';

@Controller('tenants')
export class TenantsController {
  constructor(
    @Inject(TENANTS_APPLICATION_CONTRACT)
    private readonly tenantsApplication: TenantsApplicationContract,
  ) {}

  @Public()
  @Post('register')
  async register(@Body() body: RegisterTenantDto) {
    return this.tenantsApplication.registerInitialTenant(body);
  }

  @Get('me')
  async getMe(@CurrentUser() currentUser: AuthenticatedUser) {
    const tenant = await this.tenantsApplication.getMyTenant(currentUser);

    return toTenantResponse(tenant);
  }

  @Patch('me')
  async updateMe(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() body: UpdateTenantProfileDto,
  ) {
    const tenant = await this.tenantsApplication.updateMyTenant(
      currentUser,
      body,
    );

    return toTenantResponse(tenant);
  }
}
