import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PaginatedResult, PaginationInput } from '../../../shared/types/pagination.types';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { AuthUserOnboardingContract } from '../../auth/contracts/auth-user-onboarding.contract';
import { AUTH_USER_ONBOARDING_CONTRACT } from '../../auth/contracts/auth.tokens';
import { TENANT_MEMBERSHIP_MANAGEMENT } from '../../tenants/contracts/tenants.tokens';
import { TenantMembershipManagementContract } from '../../tenants/contracts/tenant-membership-management.contract';
import { UsersManagementContract } from '../contracts/users-management.contract';
import { UsersQueryService } from '../contracts/users-query.service';
import { UsersRepositoryPort } from '../contracts/users-repository.port';
import { USERS_REPOSITORY } from '../contracts/users.tokens';
import {
  AvailableRole,
  CreateTenantUserInput,
  CreateTenantUserResult,
  CreateUserProfileInput,
  TenantUserProfile,
  UpdateTenantUserInput,
  UpdateUserProfileInput,
  UserProfile,
} from '../contracts/users.types';

@Injectable()
export class UsersService
  implements UsersQueryService, UsersManagementContract
{
  constructor(
    @Inject(USERS_REPOSITORY)
    private readonly usersRepository: UsersRepositoryPort,
    @Inject(AUTH_USER_ONBOARDING_CONTRACT)
    private readonly authUserOnboarding: AuthUserOnboardingContract,
    @Inject(TENANT_MEMBERSHIP_MANAGEMENT)
    private readonly tenantMembershipManagement: TenantMembershipManagementContract,
  ) {}

  async createProfile(input: CreateUserProfileInput): Promise<UserProfile> {
    try {
      return await this.usersRepository.create(input);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException({
          code: 'USER_ALREADY_EXISTS',
          message: 'Ja existe um usuario com este email.',
        });
      }

      throw error;
    }
  }

  async createTenantUser(
    currentUser: AuthenticatedUser,
    input: CreateTenantUserInput,
  ): Promise<CreateTenantUserResult> {
    this.ensureTenantManager(currentUser);

    const existingUser = await this.usersRepository.findByEmail(input.email);
    if (existingUser) {
      throw new ConflictException({
        code: 'USER_ALREADY_EXISTS',
        message: 'Ja existe um usuario com este email.',
      });
    }

    const role = await this.usersRepository.findRoleByCode(input.role);
    if (!role || !role.isAssignable) {
      throw new NotFoundException({
        code: 'ROLE_NOT_AVAILABLE',
        message: 'Role nao encontrada ou nao disponivel para atribuicao.',
      });
    }

    const authUser =
      input.accessType === 'MAGIC_LINK'
        ? await this.authUserOnboarding.createMagicLinkUser(input)
        : await this.authUserOnboarding.createInvitedUser(input);

    const user = await this.createProfile({
      id: authUser.authUserId,
      email: authUser.email,
      name: input.name,
    });

    const membership = await this.tenantMembershipManagement.addUserToTenant(
      currentUser.tenantId,
      user.id,
      role.code,
    );

    return {
      message:
        input.accessType === 'MAGIC_LINK'
          ? 'Usuario criado com sucesso. Enviamos um magic link para acesso.'
          : 'Usuario criado com sucesso. Enviamos um convite para definir a senha.',
      user,
      membershipRole: membership.role,
      accessType: input.accessType,
    };
  }

  async listAvailableRoles(
    currentUser: AuthenticatedUser,
  ): Promise<AvailableRole[]> {
    this.ensureTenantManager(currentUser);
    return this.usersRepository.listAssignableRoles();
  }

  async getTenantUser(
    currentUser: AuthenticatedUser,
    userId: string,
  ): Promise<TenantUserProfile> {
    this.ensureTenantManager(currentUser);

    const user = await this.usersRepository.findByIdAndTenantId(
      userId,
      currentUser.tenantId,
    );

    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'Usuario do tenant nao encontrado.',
      });
    }

    return user;
  }

  async listTenantUsers(
    currentUser: AuthenticatedUser,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<TenantUserProfile>> {
    this.ensureTenantManager(currentUser);

    return this.usersRepository.findManyByTenantId(currentUser.tenantId, pagination);
  }

  async updateTenantUser(
    currentUser: AuthenticatedUser,
    userId: string,
    input: UpdateTenantUserInput,
  ): Promise<TenantUserProfile> {
    this.ensureTenantManager(currentUser);

    const existingUser = await this.usersRepository.findByIdAndTenantId(
      userId,
      currentUser.tenantId,
    );

    if (!existingUser) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'Usuario do tenant nao encontrado.',
      });
    }

    if (input.role) {
      const role = await this.usersRepository.findRoleByCode(input.role);
      if (!role || !role.isAssignable) {
        throw new NotFoundException({
          code: 'ROLE_NOT_AVAILABLE',
          message: 'Role nao encontrada ou nao disponivel para atribuicao.',
        });
      }
    }

    return this.usersRepository.updateTenantUserById(
      currentUser.tenantId,
      userId,
      input,
    );
  }

  async findById(id: string): Promise<UserProfile> {
    const user = await this.usersRepository.findById(id);

    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'Usuario nao encontrado.',
      });
    }

    return user;
  }

  async findByEmail(email: string): Promise<UserProfile | null> {
    return this.usersRepository.findByEmail(email);
  }

  async updateProfile(
    userId: string,
    input: UpdateUserProfileInput,
  ): Promise<UserProfile> {
    return this.usersRepository.updateById(userId, input);
  }

  sanitize(user: UserProfile) {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private ensureTenantManager(currentUser: AuthenticatedUser) {
    const role = String(currentUser.tenantRole);

    if (role !== 'OWNER' && role !== 'ADMIN') {
      throw new ForbiddenException({
        code: 'TENANT_MANAGER_REQUIRED',
        message: 'Apenas owner ou administradores do tenant podem gerenciar usuarios.',
      });
    }
  }
}
