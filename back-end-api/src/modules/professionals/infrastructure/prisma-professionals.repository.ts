import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service';
import {
  normalizePagination,
  PaginatedResult,
  PaginationInput,
  toPaginatedResult,
} from '../../../shared/types/pagination.types';
import { ProfessionalsRepositoryPort } from '../contracts/professionals-repository.port';
import {
  CreateProfessionalInput,
  ProfessionalRecord,
  UpdateProfessionalInput,
} from '../contracts/professionals.types';

@Injectable()
export class PrismaProfessionalsRepository implements ProfessionalsRepositoryPort {
  constructor(private readonly prismaService: PrismaService) {}

  async create(tenantId: string, input: CreateProfessionalInput): Promise<ProfessionalRecord> {
    const professional = await (this.prismaService as any).tenantProfessional.create({
      data: {
        tenantId,
        name: input.name,
        workDays: input.workDays,
        workStartTime: input.workStartTime,
        workEndTime: input.workEndTime,
        breakStartTime: input.breakStartTime ?? null,
        breakEndTime: input.breakEndTime ?? null,
        status: input.status,
        specialties: {
          create: input.serviceIds.map((serviceId) => ({
            serviceId,
          })),
        },
      },
      include: {
        specialties: {
          include: {
            service: true,
          },
        },
      },
    });

    return this.toRecord(professional);
  }

  async findByIdAndTenantId(
    professionalId: string,
    tenantId: string,
  ): Promise<ProfessionalRecord | null> {
    const professional = await (this.prismaService as any).tenantProfessional.findFirst({
      where: {
        id: professionalId,
        tenantId,
      },
      include: {
        specialties: {
          include: {
            service: true,
          },
        },
      },
    });

    return professional ? this.toRecord(professional) : null;
  }

  async findManyByTenantId(
    tenantId: string,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<ProfessionalRecord>> {
    const { skip, pageSize } = normalizePagination(pagination);

    const [totalItems, items] = await (this.prismaService as any).$transaction([
      (this.prismaService as any).tenantProfessional.count({
        where: { tenantId },
      }),
      (this.prismaService as any).tenantProfessional.findMany({
        where: { tenantId },
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take: pageSize,
        include: {
          specialties: {
            include: {
              service: true,
            },
          },
        },
      }),
    ]);

    return toPaginatedResult(items.map((item: any) => this.toRecord(item)), totalItems, pagination);
  }

  async listActiveByTenantId(tenantId: string): Promise<ProfessionalRecord[]> {
    const items = await (this.prismaService as any).tenantProfessional.findMany({
      where: {
        tenantId,
        status: 'ACTIVE',
      },
      orderBy: [{ name: 'asc' }],
      include: {
        specialties: {
          include: {
            service: true,
          },
        },
      },
    });

    return items.map((item: any) => this.toRecord(item));
  }

  async listActiveByServiceId(
    tenantId: string,
    serviceId: string,
  ): Promise<ProfessionalRecord[]> {
    const items = await (this.prismaService as any).tenantProfessional.findMany({
      where: {
        tenantId,
        status: 'ACTIVE',
        specialties: {
          some: {
            serviceId,
            service: {
              status: 'ACTIVE',
            },
          },
        },
      },
      orderBy: [{ name: 'asc' }],
      include: {
        specialties: {
          include: {
            service: true,
          },
        },
      },
    });

    return items.map((item: any) => this.toRecord(item));
  }

  async findActiveByIdAndServiceId(
    tenantId: string,
    professionalId: string,
    serviceId: string,
  ): Promise<ProfessionalRecord | null> {
    const item = await (this.prismaService as any).tenantProfessional.findFirst({
      where: {
        id: professionalId,
        tenantId,
        status: 'ACTIVE',
        specialties: {
          some: {
            serviceId,
            service: {
              status: 'ACTIVE',
            },
          },
        },
      },
      include: {
        specialties: {
          include: {
            service: true,
          },
        },
      },
    });

    return item ? this.toRecord(item) : null;
  }

  async updateByIdAndTenantId(
    professionalId: string,
    tenantId: string,
    input: UpdateProfessionalInput,
  ): Promise<ProfessionalRecord> {
    await (this.prismaService as any).$transaction(async (tx: any) => {
      await tx.tenantProfessional.updateMany({
        where: {
          id: professionalId,
          tenantId,
        },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.workDays !== undefined ? { workDays: input.workDays } : {}),
          ...(input.workStartTime !== undefined ? { workStartTime: input.workStartTime } : {}),
          ...(input.workEndTime !== undefined ? { workEndTime: input.workEndTime } : {}),
          ...(input.breakStartTime !== undefined ? { breakStartTime: input.breakStartTime } : {}),
          ...(input.breakEndTime !== undefined ? { breakEndTime: input.breakEndTime } : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
        },
      });

      if (input.serviceIds) {
        await tx.professionalService.deleteMany({
          where: { professionalId },
        });

        await tx.professionalService.createMany({
          data: input.serviceIds.map((serviceId) => ({
            professionalId,
            serviceId,
          })),
        });
      }
    });

    const updated = await this.findByIdAndTenantId(professionalId, tenantId);

    if (!updated) {
      throw new Error('Updated tenant professional not found');
    }

    return updated;
  }

  private toRecord(professional: any): ProfessionalRecord {
    return {
      id: professional.id,
      tenantId: professional.tenantId,
      name: professional.name,
      workDays: professional.workDays,
      workStartTime: professional.workStartTime,
      workEndTime: professional.workEndTime,
      breakStartTime: professional.breakStartTime,
      breakEndTime: professional.breakEndTime,
      status: professional.status,
      specialties: (professional.specialties ?? []).map((item: any) => ({
        serviceId: item.serviceId,
        serviceName: item.service.name,
      })),
      createdAt: professional.createdAt,
      updatedAt: professional.updatedAt,
    };
  }
}
