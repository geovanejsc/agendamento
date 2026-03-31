import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, TenantDocumentType } from '@prisma/client';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { AuthProviderPort } from '../../auth/contracts/auth-provider.port';
import { AUTH_PROVIDER } from '../../auth/contracts/auth.tokens';
import { TENANT_SUBSCRIPTION_MANAGEMENT } from '../../subscriptions/contracts/subscriptions.tokens';
import {
  PreparedInitialBilling,
  TenantSubscriptionManagementContract,
} from '../../subscriptions/contracts/tenant-subscription-management.contract';
import { USERS_QUERY_SERVICE } from '../../users/contracts/users.tokens';
import { UsersQueryService } from '../../users/contracts/users-query.service';
import { toUserProfileResponse } from '../../users/contracts/users.mapper';
import { TenantContextResolverContract } from '../contracts/tenant-context-resolver.contract';
import { TENANTS_REPOSITORY } from '../contracts/tenants.tokens';
import { TenantsApplicationContract } from '../contracts/tenants-application.contract';
import { TenantsRepositoryPort } from '../contracts/tenants-repository.port';
import { toTenantResponse } from '../contracts/tenants.mapper';
import { TenantDetails, TenantWithMembership } from '../contracts/tenants.types';
import { RegisterTenantDto } from '../presentation/dto/register-tenant.dto';
import { UpdateTenantProfileDto } from '../presentation/dto/update-tenant-profile.dto';

@Injectable()
export class TenantsService
  implements TenantsApplicationContract, TenantContextResolverContract
{
  private readonly logger = new Logger(TenantsService.name);

  constructor(
    @Inject(TENANTS_REPOSITORY)
    private readonly tenantsRepository: TenantsRepositoryPort,
    @Inject(AUTH_PROVIDER)
    private readonly authProvider: AuthProviderPort,
    @Inject(TENANT_SUBSCRIPTION_MANAGEMENT)
    private readonly tenantSubscriptionManagement: TenantSubscriptionManagementContract,
    @Inject(USERS_QUERY_SERVICE)
    private readonly usersQueryService: UsersQueryService,
    private readonly prismaService: PrismaService,
  ) {}

  async registerInitialTenant(input: RegisterTenantDto) {
    this.validateDocument(input.document, input.documentType);

    const existingTenant = await this.tenantsRepository.findByDocument(input.document);
    if (existingTenant) {
      throw new ConflictException({
        code: 'TENANT_DOCUMENT_ALREADY_EXISTS',
        message: 'Ja existe um tenant com este documento.',
      });
    }

    const existingUser = await this.usersQueryService.findByEmail(input.email);
    if (existingUser) {
      throw new ConflictException({
        code: 'USER_ALREADY_EXISTS',
        message: 'Ja existe um usuario com este email.',
      });
    }

    const ownerRole = await this.tenantsRepository.findRoleByCode('OWNER');
    if (!ownerRole) {
      throw new NotFoundException({
        code: 'OWNER_ROLE_NOT_CONFIGURED',
        message: 'A role OWNER precisa existir no bootstrap do sistema.',
      });
    }

    const tenantId = randomUUID();
    let authUserId: string | null = null;
    let preparedBilling: PreparedInitialBilling | null = null;

    try {
      const authUser = await this.authProvider.registerWithPassword({
        email: input.email,
        password: input.password,
        name: input.name,
      });
      authUserId = authUser.authUserId;

      preparedBilling = await this.tenantSubscriptionManagement.prepareInitialBilling({
        tenantId,
        name: input.name,
        email: authUser.email,
        phone: input.phone,
        document: input.document,
      });

      const billing = preparedBilling;

      if (!billing) {
        throw new ConflictException({
          code: 'TENANT_BILLING_PREPARATION_FAILED',
          message: 'Nao foi possivel preparar o billing inicial do tenant.',
        });
      }

      const result = await this.prismaService.$transaction(async (tx) => {
        const user = await (tx as any).user.create({
          data: {
            id: authUser.authUserId,
            email: authUser.email,
            name: input.name,
            phone: input.phone,
          },
        });

        const tenant = await (tx as any).tenant.create({
          data: {
            id: tenantId,
            name: input.name,
            document: input.document,
            documentType: input.documentType,
            phone: input.phone,
            stripeCustomerId: billing.stripeCustomerId,
          },
        });

        const membership = await (tx as any).tenantMembership.create({
          data: {
            tenantId: tenant.id,
            userId: user.id,
            roleCode: ownerRole.code,
          },
        });

        await (tx as any).tenantSubscription.create({
          data: {
            tenantId: tenant.id,
            planId: billing.trialPlanId,
            status: 'TRIALING',
            startedAt: billing.startedAt,
            trialEndsAt: billing.trialEndsAt,
            currentPeriodStartsAt: billing.currentPeriodStartsAt,
            currentPeriodEndsAt: billing.currentPeriodEndsAt,
          },
        });

        return { user, tenant, membership };
      });

      return {
        message:
          'Tenant criado com sucesso. Enviamos o email de confirmacao de acesso e configuramos o trial inicial do tenant.',
        tenant: toTenantResponse({
          tenant: result.tenant,
          membership: {
            ...result.membership,
            role: result.membership.roleCode,
          },
        }),
        adminUser: toUserProfileResponse(result.user),
      };
    } catch (error) {
      await this.rollbackTenantRegistration(authUserId, preparedBilling?.stripeCustomerId);
      this.handleTenantRegistrationError(error);
    }
  }

  async getMyTenant(currentUser: AuthenticatedUser): Promise<TenantDetails> {
    const tenant = await this.requireManagerTenant(currentUser);

    return {
      ...tenant,
      adminEmail: currentUser.email,
    };
  }

  async updateMyTenant(
    currentUser: AuthenticatedUser,
    input: UpdateTenantProfileDto,
  ): Promise<TenantDetails> {
    const tenantData = await this.requireManagerTenant(currentUser);

    const updatedTenant = await this.tenantsRepository.updateTenantById(
      currentUser.tenantId,
      input,
    );

    return {
      tenant: updatedTenant,
      membership: tenantData.membership,
      adminEmail: currentUser.email,
    };
  }

  async resolveByUserId(userId: string) {
    const tenant = await this.tenantsRepository.findPrimaryTenantByUserId(userId);

    if (!tenant) {
      throw new NotFoundException({
        code: 'TENANT_CONTEXT_NOT_FOUND',
        message: 'Tenant do usuario autenticado nao encontrado.',
      });
    }

    return {
      tenantId: tenant.tenant.id,
      tenantRole: tenant.membership.role,
    };
  }

  private async rollbackTenantRegistration(
    authUserId: string | null,
    stripeCustomerId?: string | null,
  ) {
    if (authUserId) {
      try {
        await this.authProvider.deleteUser(authUserId);
      } catch (error) {
        this.logger.warn(
          `Failed to rollback auth user ${authUserId}`,
          error instanceof Error ? error.stack : undefined,
        );
      }
    }

    if (stripeCustomerId) {
      await this.tenantSubscriptionManagement.rollbackInitialBilling(
        stripeCustomerId,
      );
    }
  }

  private handleTenantRegistrationError(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException({
        code: 'TENANT_REGISTRATION_CONFLICT',
        message: 'Nao foi possivel concluir o cadastro por conflito de dados.',
      });
    }

    throw error;
  }

  private async requireManagerTenant(
    currentUser: AuthenticatedUser,
  ): Promise<TenantWithMembership> {
    const tenant = await this.tenantsRepository.findById(currentUser.tenantId);

    if (!tenant) {
      throw new NotFoundException({
        code: 'TENANT_NOT_FOUND',
        message: 'Tenant do usuario nao encontrado.',
      });
    }

    if (!this.isTenantManager(currentUser.tenantRole)) {
      throw new ForbiddenException({
        code: 'TENANT_MANAGER_REQUIRED',
        message: 'Apenas owner ou administradores do tenant podem executar esta operacao.',
      });
    }

    return {
      tenant,
      membership: {
        id: '',
        tenantId: currentUser.tenantId,
        userId: currentUser.sub,
        role: currentUser.tenantRole,
        createdAt: tenant.createdAt,
        updatedAt: tenant.updatedAt,
      },
    };
  }

  private isTenantManager(role: string): boolean {
    return role === 'OWNER' || role === 'ADMIN';
  }

  private validateDocument(document: string, documentType: TenantDocumentType) {
    if (documentType === TenantDocumentType.CPF && document.length !== 11) {
      throw new ConflictException({
        code: 'INVALID_DOCUMENT',
        message: 'CPF invalido.',
      });
    }

    if (documentType === TenantDocumentType.CNPJ && document.length !== 14) {
      throw new ConflictException({
        code: 'INVALID_DOCUMENT',
        message: 'CNPJ invalido.',
      });
    }
  }
}
