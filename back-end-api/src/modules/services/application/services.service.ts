import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PaginationInput, PaginatedResult } from '../../../shared/types/pagination.types';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { ServicesManagementContract } from '../contracts/services-management.contract';
import { ServicesQueryContract } from '../contracts/services-query.contract';
import { ServicesRepositoryPort } from '../contracts/services-repository.port';
import {
  CreateTenantServiceInput,
  ServiceRecord,
  UpdateTenantServiceInput,
} from '../contracts/services.types';
import { SERVICES_REPOSITORY } from '../contracts/services.tokens';

@Injectable()
export class ServicesService implements ServicesManagementContract {
  constructor(
    @Inject(SERVICES_REPOSITORY)
    private readonly servicesRepository: ServicesRepositoryPort,
  ) {}

  async createTenantService(
    currentUser: AuthenticatedUser,
    input: CreateTenantServiceInput,
  ): Promise<ServiceRecord> {
    this.ensureTenantManager(currentUser);

    try {
      return await this.servicesRepository.create(currentUser.tenantId, input);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException({
          code: 'SERVICE_ALREADY_EXISTS',
          message: 'Já existe um serviço com este nome neste tenant.',
        });
      }

      throw error;
    }
  }

  listTenantServices(
    currentUser: AuthenticatedUser,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<ServiceRecord>> {
    this.ensureTenantManager(currentUser);
    return this.servicesRepository.findManyByTenantId(currentUser.tenantId, pagination);
  }

  listActiveByTenantId(tenantId: string) {
    return this.servicesRepository.findActiveByTenantId(tenantId);
  }

  findActiveByIds(tenantId: string, serviceIds: string[]) {
    return this.servicesRepository.findActiveByIds(tenantId, serviceIds);
  }

  async getTenantService(
    currentUser: AuthenticatedUser,
    serviceId: string,
  ): Promise<ServiceRecord> {
    this.ensureTenantManager(currentUser);

    const service = await this.servicesRepository.findByIdAndTenantId(
      serviceId,
      currentUser.tenantId,
    );

    if (!service) {
      throw new NotFoundException({
        code: 'SERVICE_NOT_FOUND',
        message: 'Serviço não encontrado para este tenant.',
      });
    }

    return service;
  }

  async updateTenantService(
    currentUser: AuthenticatedUser,
    serviceId: string,
    input: UpdateTenantServiceInput,
  ): Promise<ServiceRecord> {
    this.ensureTenantManager(currentUser);

    const existing = await this.servicesRepository.findByIdAndTenantId(
      serviceId,
      currentUser.tenantId,
    );

    if (!existing) {
      throw new NotFoundException({
        code: 'SERVICE_NOT_FOUND',
        message: 'Serviço não encontrado para este tenant.',
      });
    }

    try {
      return await this.servicesRepository.updateByIdAndTenantId(
        serviceId,
        currentUser.tenantId,
        input,
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException({
          code: 'SERVICE_ALREADY_EXISTS',
          message: 'Já existe um serviço com este nome neste tenant.',
        });
      }

      throw error;
    }
  }

  private ensureTenantManager(currentUser: AuthenticatedUser) {
    const role = String(currentUser.tenantRole);

    if (role !== 'OWNER' && role !== 'ADMIN') {
      throw new ForbiddenException({
        code: 'TENANT_MANAGER_REQUIRED',
        message: 'Apenas owner ou administradores do tenant podem gerenciar serviços.',
      });
    }
  }
}
