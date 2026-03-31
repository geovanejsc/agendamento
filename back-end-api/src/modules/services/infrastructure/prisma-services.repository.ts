import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service';
import {
  normalizePagination,
  PaginatedResult,
  PaginationInput,
  toPaginatedResult,
} from '../../../shared/types/pagination.types';
import { ServicesRepositoryPort } from '../contracts/services-repository.port';
import {
  ActiveServiceSummary,
  CreateTenantServiceInput,
  ServiceRecord,
  UpdateTenantServiceInput,
} from '../contracts/services.types';

@Injectable()
export class PrismaServicesRepository implements ServicesRepositoryPort {
  constructor(private readonly prismaService: PrismaService) {}

  create(tenantId: string, input: CreateTenantServiceInput): Promise<ServiceRecord> {
    return (this.prismaService as any).tenantService.create({
      data: {
        tenantId,
        name: input.name,
        durationInMinutes: input.durationInMinutes,
        priceInCents: input.priceInCents,
        status: input.status,
      },
    });
  }

  findByIdAndTenantId(
    serviceId: string,
    tenantId: string,
  ): Promise<ServiceRecord | null> {
    return (this.prismaService as any).tenantService.findFirst({
      where: {
        id: serviceId,
        tenantId,
      },
    });
  }

  findByName(tenantId: string, name: string): Promise<ServiceRecord | null> {
    return (this.prismaService as any).tenantService.findFirst({
      where: {
        tenantId,
        name,
      },
    });
  }

  async findManyByTenantId(
    tenantId: string,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<ServiceRecord>> {
    const { skip, pageSize } = normalizePagination(pagination);

    const [totalItems, items] = await (this.prismaService as any).$transaction([
      (this.prismaService as any).tenantService.count({
        where: { tenantId },
      }),
      (this.prismaService as any).tenantService.findMany({
        where: { tenantId },
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take: pageSize,
      }),
    ]);

    return toPaginatedResult(items, totalItems, pagination);
  }

  findActiveByTenantId(tenantId: string): Promise<ActiveServiceSummary[]> {
    return (this.prismaService as any).tenantService.findMany({
      where: {
        tenantId,
        status: 'ACTIVE',
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: [{ name: 'asc' }],
    });
  }

  findActiveByIds(tenantId: string, serviceIds: string[]): Promise<ServiceRecord[]> {
    return (this.prismaService as any).tenantService.findMany({
      where: {
        tenantId,
        status: 'ACTIVE',
        id: {
          in: serviceIds,
        },
      },
    });
  }

  async updateByIdAndTenantId(
    serviceId: string,
    tenantId: string,
    input: UpdateTenantServiceInput,
  ): Promise<ServiceRecord> {
    await (this.prismaService as any).tenantService.updateMany({
      where: {
        id: serviceId,
        tenantId,
      },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.durationInMinutes !== undefined
          ? { durationInMinutes: input.durationInMinutes }
          : {}),
        ...(input.priceInCents !== undefined ? { priceInCents: input.priceInCents } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
      },
    });

    const updated = await this.findByIdAndTenantId(serviceId, tenantId);

    if (!updated) {
      throw new Error('Updated tenant service not found');
    }

    return updated;
  }
}
