import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service';
import {
  normalizePagination,
  PaginatedResult,
  PaginationInput,
  toPaginatedResult,
} from '../../../shared/types/pagination.types';
import { CustomersRepositoryPort } from '../contracts/customers-repository.port';
import { CreateCustomerInput, CustomerRecord, UpdateCustomerInput } from '../contracts/customers.types';

@Injectable()
export class PrismaCustomersRepository implements CustomersRepositoryPort {
  constructor(private readonly prismaService: PrismaService) {}

  create(tenantId: string, input: CreateCustomerInput): Promise<CustomerRecord> {
    return (this.prismaService as any).tenantCustomer.create({
      data: {
        tenantId,
        name: input.name,
        phone: input.phone,
        notes: input.notes ?? null,
      },
    });
  }

  findByIdAndTenantId(customerId: string, tenantId: string): Promise<CustomerRecord | null> {
    return (this.prismaService as any).tenantCustomer.findFirst({
      where: {
        id: customerId,
        tenantId,
      },
    });
  }

  searchByTenantId(tenantId: string, search?: string, limit = 10): Promise<CustomerRecord[]> {
    const normalizedSearch = search?.trim();

    return (this.prismaService as any).tenantCustomer.findMany({
      where: {
        tenantId,
        ...(normalizedSearch
          ? {
              OR: [
                {
                  name: {
                    contains: normalizedSearch,
                    mode: 'insensitive',
                  },
                },
                {
                  phone: {
                    contains: normalizedSearch.replace(/\D/g, ''),
                  },
                },
              ],
            }
          : {}),
      },
      orderBy: [{ name: 'asc' }],
      take: Math.max(1, Math.min(limit, 25)),
    });
  }

  async findManyByTenantId(
    tenantId: string,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<CustomerRecord>> {
    const { skip, pageSize } = normalizePagination(pagination);

    const [totalItems, items] = await (this.prismaService as any).$transaction([
      (this.prismaService as any).tenantCustomer.count({
        where: { tenantId },
      }),
      (this.prismaService as any).tenantCustomer.findMany({
        where: { tenantId },
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take: pageSize,
      }),
    ]);

    return toPaginatedResult(items, totalItems, pagination);
  }

  async updateByIdAndTenantId(
    customerId: string,
    tenantId: string,
    input: UpdateCustomerInput,
  ): Promise<CustomerRecord> {
    await (this.prismaService as any).tenantCustomer.updateMany({
      where: {
        id: customerId,
        tenantId,
      },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.notes !== undefined ? { notes: input.notes } : {}),
      },
    });

    const updated = await this.findByIdAndTenantId(customerId, tenantId);

    if (!updated) {
      throw new Error('Updated tenant customer not found');
    }

    return updated;
  }
}
