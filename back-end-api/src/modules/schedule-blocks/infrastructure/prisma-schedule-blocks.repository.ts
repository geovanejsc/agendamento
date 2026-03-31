import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service';
import {
  normalizePagination,
  PaginatedResult,
  PaginationInput,
  toPaginatedResult,
} from '../../../shared/types/pagination.types';
import { ScheduleBlocksRepositoryPort } from '../contracts/schedule-blocks-repository.port';
import {
  CreateScheduleBlockInput,
  ScheduleBlockRecord,
  UpdateScheduleBlockInput,
} from '../contracts/schedule-blocks.types';

@Injectable()
export class PrismaScheduleBlocksRepository implements ScheduleBlocksRepositoryPort {
  constructor(private readonly prismaService: PrismaService) {}

  async create(
    tenantId: string,
    input: CreateScheduleBlockInput,
  ): Promise<ScheduleBlockRecord> {
    const block = await (this.prismaService as any).tenantScheduleBlock.create({
      data: {
        tenantId,
        blockType: input.blockType,
        appliesToAllProfessionals: input.appliesToAllProfessionals,
        isRecurringWeekly: input.isRecurringWeekly,
        recurrenceDays: input.recurrenceDays,
        startDate: input.startDate,
        endDate: input.endDate ?? null,
        startTime: input.startTime ?? null,
        endTime: input.endTime ?? null,
        reason: input.reason ?? null,
        professionals: input.appliesToAllProfessionals
          ? undefined
          : {
              create: input.professionalIds.map((professionalId) => ({ professionalId })),
            },
      },
      include: this.includeRelations(),
    });

    return this.toRecord(block);
  }

  async findByIdAndTenantId(
    blockId: string,
    tenantId: string,
  ): Promise<ScheduleBlockRecord | null> {
    const block = await (this.prismaService as any).tenantScheduleBlock.findFirst({
      where: {
        id: blockId,
        tenantId,
      },
      include: this.includeRelations(),
    });

    return block ? this.toRecord(block) : null;
  }

  async findManyActiveOrFutureByTenantId(
    tenantId: string,
    referenceDate: string,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<ScheduleBlockRecord>> {
    const { skip, pageSize } = normalizePagination(pagination);
    const where = {
      tenantId,
      OR: [
        { endDate: null, startDate: { gte: referenceDate } },
        { endDate: { gte: referenceDate } },
      ],
    };

    const [totalItems, items] = await (this.prismaService as any).$transaction([
      (this.prismaService as any).tenantScheduleBlock.count({ where }),
      (this.prismaService as any).tenantScheduleBlock.findMany({
        where,
        orderBy: [{ startDate: 'asc' }, { createdAt: 'asc' }],
        skip,
        take: pageSize,
        include: this.includeRelations(),
      }),
    ]);

    return toPaginatedResult(items.map((item: any) => this.toRecord(item)), totalItems, pagination);
  }

  async updateByIdAndTenantId(
    blockId: string,
    tenantId: string,
    input: UpdateScheduleBlockInput,
  ): Promise<ScheduleBlockRecord> {
    await (this.prismaService as any).$transaction(async (tx: any) => {
      await tx.tenantScheduleBlock.updateMany({
        where: {
          id: blockId,
          tenantId,
        },
        data: {
          blockType: input.blockType,
          appliesToAllProfessionals: input.appliesToAllProfessionals,
          isRecurringWeekly: input.isRecurringWeekly,
          recurrenceDays: input.recurrenceDays,
          startDate: input.startDate,
          endDate: input.endDate ?? null,
          startTime: input.startTime ?? null,
          endTime: input.endTime ?? null,
          reason: input.reason ?? null,
        },
      });

      await tx.scheduleBlockProfessional.deleteMany({
        where: { blockId },
      });

      if (!input.appliesToAllProfessionals && input.professionalIds.length) {
        await tx.scheduleBlockProfessional.createMany({
          data: input.professionalIds.map((professionalId) => ({
            blockId,
            professionalId,
          })),
        });
      }
    });

    const updated = await this.findByIdAndTenantId(blockId, tenantId);

    if (!updated) {
      throw new Error('Updated schedule block not found');
    }

    return updated;
  }

  async deleteByIdAndTenantId(blockId: string, tenantId: string): Promise<void> {
    await (this.prismaService as any).tenantScheduleBlock.deleteMany({
      where: {
        id: blockId,
        tenantId,
      },
    });
  }

  async listApplicableForDate(
    tenantId: string,
    date: string,
    professionalId?: string,
  ): Promise<ScheduleBlockRecord[]> {
    const items = await (this.prismaService as any).tenantScheduleBlock.findMany({
      where: {
        tenantId,
        startDate: { lte: date },
        AND: [
          {
            OR: [{ endDate: null }, { endDate: { gte: date } }],
          },
          ...(professionalId
            ? [
                {
                  OR: [
                    { appliesToAllProfessionals: true },
                    {
                      professionals: {
                        some: { professionalId },
                      },
                    },
                  ],
                },
              ]
            : []),
        ],
      },
      include: this.includeRelations(),
      orderBy: [{ startDate: 'asc' }, { createdAt: 'asc' }],
    });

    return items.map((item: any) => this.toRecord(item));
  }

  async listProfessionalIdsForBlock(blockId: string): Promise<string[]> {
    const rows = await (this.prismaService as any).scheduleBlockProfessional.findMany({
      where: { blockId },
      select: { professionalId: true },
    });

    return rows.map((row: { professionalId: string }) => row.professionalId);
  }

  private includeRelations() {
    return {
      professionals: {
        include: {
          professional: true,
        },
      },
    };
  }

  private toRecord(block: any): ScheduleBlockRecord {
    return {
      id: block.id,
      tenantId: block.tenantId,
      blockType: block.blockType,
      appliesToAllProfessionals: block.appliesToAllProfessionals,
      isRecurringWeekly: block.isRecurringWeekly,
      recurrenceDays: block.recurrenceDays,
      startDate: block.startDate,
      endDate: block.endDate,
      startTime: block.startTime,
      endTime: block.endTime,
      reason: block.reason,
      professionals: (block.professionals ?? []).map((item: any) => ({
        id: item.professional.id,
        name: item.professional.name,
      })),
      createdAt: block.createdAt,
      updatedAt: block.updatedAt,
    };
  }
}
