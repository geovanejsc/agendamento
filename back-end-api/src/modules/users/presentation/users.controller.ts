import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { CurrentUser } from '../../../shared/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../../shared/dto/pagination-query.dto';
import { UsersManagementContract } from '../contracts/users-management.contract';
import { UsersQueryService } from '../contracts/users-query.service';
import {
  toCurrentUserResponse,
  toTenantUserResponse,
  toUserProfileResponse,
} from '../contracts/users.mapper';
import {
  USERS_MANAGEMENT_CONTRACT,
  USERS_QUERY_SERVICE,
} from '../contracts/users.tokens';
import { CreateTenantUserDto } from './dto/create-tenant-user.dto';
import { UpdateMeDto } from './dto/update-me.dto';
import { UpdateTenantUserDto } from './dto/update-tenant-user.dto';

@Controller('users')
export class UsersController {
  constructor(
    @Inject(USERS_QUERY_SERVICE)
    private readonly usersQueryService: UsersQueryService,
    @Inject(USERS_MANAGEMENT_CONTRACT)
    private readonly usersManagementContract: UsersManagementContract,
  ) {}

  @Post()
  async createTenantUser(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() body: CreateTenantUserDto,
  ) {
    const result = await this.usersManagementContract.createTenantUser(
      currentUser,
      body,
    );

    return {
      message: result.message,
      user: toUserProfileResponse(result.user),
      role: result.membershipRole,
      accessType: result.accessType,
    };
  }

  @Get('roles')
  async listAssignableRoles(@CurrentUser() currentUser: AuthenticatedUser) {
    return this.usersQueryService.listAvailableRoles(currentUser);
  }

  @Get()
  async listTenantUsers(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query() query: PaginationQueryDto,
  ) {
    const users = await this.usersQueryService.listTenantUsers(currentUser, query);

    return {
      ...users,
      items: users.items.map(toTenantUserResponse),
    };
  }

  @Get('me')
  async getMe(@CurrentUser() currentUser: AuthenticatedUser) {
    const user = await this.usersQueryService.findById(currentUser.sub);

    return toCurrentUserResponse(user, currentUser.tenantRole);
  }

  @Patch('me')
  async updateMe(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() body: UpdateMeDto,
  ) {
    const user = await this.usersManagementContract.updateProfile(
      currentUser.sub,
      body,
    );

    return toUserProfileResponse(user);
  }

  @Get(':userId')
  async getTenantUser(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('userId') userId: string,
  ) {
    const user = await this.usersQueryService.getTenantUser(currentUser, userId);

    return toTenantUserResponse(user);
  }

  @Patch(':userId')
  async updateTenantUser(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('userId') userId: string,
    @Body() body: UpdateTenantUserDto,
  ) {
    const user = await this.usersManagementContract.updateTenantUser(
      currentUser,
      userId,
      body,
    );

    return toTenantUserResponse(user);
  }
}
