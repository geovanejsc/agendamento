import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PaginatedResult, PaginationInput } from '../../../shared/types/pagination.types';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { CustomersManagementContract } from '../contracts/customers-management.contract';
import { CustomersQueryContract } from '../contracts/customers-query.contract';
import { CustomersRepositoryPort } from '../contracts/customers-repository.port';
import {
  CreateCustomerInput,
  CustomerRecord,
  UpdateCustomerInput,
} from '../contracts/customers.types';
import { CUSTOMERS_REPOSITORY } from '../contracts/customers.tokens';

@Injectable()
export class CustomersService
  implements CustomersManagementContract, CustomersQueryContract
{
  constructor(
    @Inject(CUSTOMERS_REPOSITORY)
    private readonly customersRepository: CustomersRepositoryPort,
  ) {}

  async createCustomer(
    currentUser: AuthenticatedUser,
    input: CreateCustomerInput,
  ): Promise<CustomerRecord> {
    this.ensureTenantManager(currentUser);
    const normalizedInput = this.normalizeInput(input);

    try {
      return await this.customersRepository.create(currentUser.tenantId, normalizedInput);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException({
          code: 'CUSTOMER_ALREADY_EXISTS',
          message: 'Ja existe um cliente com este WhatsApp neste tenant.',
        });
      }

      throw error;
    }
  }

  listCustomers(
    currentUser: AuthenticatedUser,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<CustomerRecord>> {
    this.ensureTenantManager(currentUser);
    return this.customersRepository.findManyByTenantId(currentUser.tenantId, pagination);
  }

  searchByTenantId(tenantId: string, search?: string, limit?: number) {
    return this.customersRepository.searchByTenantId(tenantId, search, limit);
  }

  findByIdAndTenantId(customerId: string, tenantId: string) {
    return this.customersRepository.findByIdAndTenantId(customerId, tenantId);
  }

  async getCustomer(
    currentUser: AuthenticatedUser,
    customerId: string,
  ): Promise<CustomerRecord> {
    this.ensureTenantManager(currentUser);

    const customer = await this.customersRepository.findByIdAndTenantId(
      customerId,
      currentUser.tenantId,
    );

    if (!customer) {
      throw new NotFoundException({
        code: 'CUSTOMER_NOT_FOUND',
        message: 'Cliente nao encontrado para este tenant.',
      });
    }

    return customer;
  }

  async updateCustomer(
    currentUser: AuthenticatedUser,
    customerId: string,
    input: UpdateCustomerInput,
  ): Promise<CustomerRecord> {
    this.ensureTenantManager(currentUser);

    const existing = await this.customersRepository.findByIdAndTenantId(
      customerId,
      currentUser.tenantId,
    );

    if (!existing) {
      throw new NotFoundException({
        code: 'CUSTOMER_NOT_FOUND',
        message: 'Cliente nao encontrado para este tenant.',
      });
    }

    const normalizedInput = this.normalizeInput(input);

    try {
      return await this.customersRepository.updateByIdAndTenantId(
        customerId,
        currentUser.tenantId,
        normalizedInput,
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException({
          code: 'CUSTOMER_ALREADY_EXISTS',
          message: 'Ja existe um cliente com este WhatsApp neste tenant.',
        });
      }

      throw error;
    }
  }

  private normalizeInput<T extends UpdateCustomerInput | CreateCustomerInput>(input: T): T {
    const normalized = { ...input };

    if (normalized.name !== undefined) {
      normalized.name = normalized.name.trim();
    }

    if (normalized.phone !== undefined) {
      const digits = normalized.phone.replace(/\D/g, '');

      if (digits.length < 10 || digits.length > 11) {
        throw new BadRequestException({
          code: 'CUSTOMER_INVALID_PHONE',
          message: 'Informe um WhatsApp valido com DDD.',
        });
      }

      normalized.phone = digits;
    }

    if (normalized.notes !== undefined) {
      const notes = normalized.notes?.trim() ?? null;
      normalized.notes = notes && notes.length > 0 ? notes : null;
    }

    return normalized;
  }

  private ensureTenantManager(currentUser: AuthenticatedUser) {
    const role = String(currentUser.tenantRole);

    if (role !== 'OWNER' && role !== 'ADMIN') {
      throw new ForbiddenException({
        code: 'TENANT_MANAGER_REQUIRED',
        message: 'Apenas owner ou administradores do tenant podem gerenciar clientes.',
      });
    }
  }
}
