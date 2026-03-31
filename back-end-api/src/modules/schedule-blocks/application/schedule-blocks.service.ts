import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service';
import { PaginatedResult, PaginationInput } from '../../../shared/types/pagination.types';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { ProfessionalsQueryContract } from '../../professionals/contracts/professionals-query.contract';
import { PROFESSIONALS_QUERY_CONTRACT } from '../../professionals/contracts/professionals.tokens';
import { ScheduleBlocksManagementContract } from '../contracts/schedule-blocks-management.contract';
import { ScheduleBlocksQueryContract } from '../contracts/schedule-blocks-query.contract';
import { ScheduleBlocksRepositoryPort } from '../contracts/schedule-blocks-repository.port';
import {
  CreateScheduleBlockInput,
  ScheduleBlockOccurrence,
  ScheduleBlockRecord,
  UpdateScheduleBlockInput,
} from '../contracts/schedule-blocks.types';
import { SCHEDULE_BLOCKS_REPOSITORY } from '../contracts/schedule-blocks.tokens';

@Injectable()
export class ScheduleBlocksService
  implements ScheduleBlocksManagementContract, ScheduleBlocksQueryContract
{
  constructor(
    @Inject(SCHEDULE_BLOCKS_REPOSITORY)
    private readonly scheduleBlocksRepository: ScheduleBlocksRepositoryPort,
    @Inject(PROFESSIONALS_QUERY_CONTRACT)
    private readonly professionalsQuery: ProfessionalsQueryContract,
    private readonly prismaService: PrismaService,
  ) {}

  listScheduleBlocks(
    currentUser: AuthenticatedUser,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<ScheduleBlockRecord>> {
    this.ensureTenantManager(currentUser);
    return this.scheduleBlocksRepository.findManyActiveOrFutureByTenantId(
      currentUser.tenantId,
      this.today(),
      pagination,
    );
  }

  async createScheduleBlock(
    currentUser: AuthenticatedUser,
    input: CreateScheduleBlockInput,
  ): Promise<ScheduleBlockRecord> {
    this.ensureTenantManager(currentUser);
    const normalized = await this.normalizeAndValidate(currentUser.tenantId, input);
    await this.ensureNoAppointmentConflicts(currentUser.tenantId, normalized);
    return this.scheduleBlocksRepository.create(currentUser.tenantId, normalized);
  }

  async updateScheduleBlock(
    currentUser: AuthenticatedUser,
    blockId: string,
    input: UpdateScheduleBlockInput,
  ): Promise<ScheduleBlockRecord> {
    this.ensureTenantManager(currentUser);

    const existing = await this.scheduleBlocksRepository.findByIdAndTenantId(
      blockId,
      currentUser.tenantId,
    );

    if (!existing) {
      throw new NotFoundException({
        code: 'SCHEDULE_BLOCK_NOT_FOUND',
        message: 'Bloqueio de agenda nao encontrado para este tenant.',
      });
    }

    const normalized = await this.normalizeAndValidate(currentUser.tenantId, input);
    await this.ensureNoAppointmentConflicts(currentUser.tenantId, normalized);
    return this.scheduleBlocksRepository.updateByIdAndTenantId(
      blockId,
      currentUser.tenantId,
      normalized,
    );
  }

  async deleteScheduleBlock(currentUser: AuthenticatedUser, blockId: string): Promise<void> {
    this.ensureTenantManager(currentUser);
    await this.scheduleBlocksRepository.deleteByIdAndTenantId(blockId, currentUser.tenantId);
  }

  async listOccurrencesForDate(
    tenantId: string,
    date: string,
    professionalId?: string,
  ): Promise<ScheduleBlockOccurrence[]> {
    const weekday = this.getWeekdayFromDate(date);
    const activeProfessionals = await this.professionalsQuery.listActiveByTenantId(tenantId);
    const blocks = await this.scheduleBlocksRepository.listApplicableForDate(
      tenantId,
      date,
      professionalId,
    );

    return blocks.flatMap((block) => {
      if (block.isRecurringWeekly && !block.recurrenceDays.includes(weekday)) {
        return [];
      }

      const applicableProfessionalIds = block.appliesToAllProfessionals
        ? activeProfessionals
            .filter((item) => (!professionalId ? true : item.id === professionalId))
            .map((item) => item.id)
        : block.professionals
            .filter((item) => (!professionalId ? true : item.id === professionalId))
            .map((item) => item.id);

      return applicableProfessionalIds.map((item) => ({
        id: block.id,
        blockType: block.blockType,
        reason: block.reason,
        professionalId: item,
        date,
        startTime: block.startTime ?? '00:00',
        endTime: block.endTime ?? '23:59',
        appliesToAllProfessionals: block.appliesToAllProfessionals,
      }));
    });
  }

  async hasConflictForRange(
    tenantId: string,
    professionalId: string,
    date: string,
    startTime: string,
    endTime: string,
  ): Promise<boolean> {
    const occurrences = await this.listOccurrencesForDate(tenantId, date, professionalId);
    const start = this.toMinutes(startTime);
    const end = this.toMinutes(endTime);

    return occurrences.some((item) =>
      this.rangesOverlap(start, end, this.toMinutes(item.startTime), this.toMinutes(item.endTime)),
    );
  }

  private async normalizeAndValidate(
    tenantId: string,
    input: CreateScheduleBlockInput,
  ): Promise<CreateScheduleBlockInput> {
    const normalized: CreateScheduleBlockInput = {
      ...input,
      professionalIds: Array.from(new Set(input.professionalIds ?? [])),
      recurrenceDays: Array.from(new Set(input.recurrenceDays ?? [])),
      reason: input.reason?.trim() || null,
      endDate: input.endDate || null,
      startTime: input.startTime || null,
      endTime: input.endTime || null,
    };

    if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized.startDate)) {
      throw new BadRequestException({
        code: 'SCHEDULE_BLOCK_INVALID_START_DATE',
        message: 'Informe uma data inicial valida no formato YYYY-MM-DD.',
      });
    }

    if (normalized.endDate && !/^\d{4}-\d{2}-\d{2}$/.test(normalized.endDate)) {
      throw new BadRequestException({
        code: 'SCHEDULE_BLOCK_INVALID_END_DATE',
        message: 'Informe uma data final valida no formato YYYY-MM-DD.',
      });
    }

    if (normalized.endDate && normalized.endDate < normalized.startDate) {
      throw new BadRequestException({
        code: 'SCHEDULE_BLOCK_INVALID_DATE_RANGE',
        message: 'A data final deve ser igual ou posterior a data inicial.',
      });
    }

    if (normalized.isRecurringWeekly) {
      if (!normalized.endDate) {
        throw new BadRequestException({
          code: 'SCHEDULE_BLOCK_RECURRING_END_DATE_REQUIRED',
          message: 'Bloqueios recorrentes precisam de data final.',
        });
      }

      if (!normalized.recurrenceDays.length) {
        throw new BadRequestException({
          code: 'SCHEDULE_BLOCK_RECURRING_DAYS_REQUIRED',
          message: 'Selecione ao menos um dia da semana para bloqueio recorrente.',
        });
      }
    } else {
      normalized.recurrenceDays = [];
    }

    const isAllDayType =
      normalized.blockType === 'VACATION' || normalized.blockType === 'DAY_OFF';

    if (isAllDayType) {
      normalized.startTime = null;
      normalized.endTime = null;
    } else {
      if (!normalized.startTime || !normalized.endTime) {
        throw new BadRequestException({
          code: 'SCHEDULE_BLOCK_TIME_REQUIRED',
          message: 'Informe horario inicial e final para este tipo de bloqueio.',
        });
      }

      if (
        !/^\d{2}:\d{2}$/.test(normalized.startTime) ||
        !/^\d{2}:\d{2}$/.test(normalized.endTime)
      ) {
        throw new BadRequestException({
          code: 'SCHEDULE_BLOCK_INVALID_TIME',
          message: 'Informe horarios validos no formato HH:mm.',
        });
      }

      if (normalized.startTime >= normalized.endTime) {
        throw new BadRequestException({
          code: 'SCHEDULE_BLOCK_INVALID_TIME_RANGE',
          message: 'O horario inicial deve ser anterior ao horario final.',
        });
      }
    }

    if (!normalized.appliesToAllProfessionals) {
      if (!normalized.professionalIds.length) {
        throw new BadRequestException({
          code: 'SCHEDULE_BLOCK_PROFESSIONALS_REQUIRED',
          message: 'Selecione ao menos um profissional para o bloqueio.',
        });
      }

      const activeProfessionals = await this.professionalsQuery.listActiveByTenantId(tenantId);
      const activeIds = new Set(activeProfessionals.map((item) => item.id));

      if (normalized.professionalIds.some((item) => !activeIds.has(item))) {
        throw new BadRequestException({
          code: 'SCHEDULE_BLOCK_INVALID_PROFESSIONALS',
          message: 'Um ou mais profissionais selecionados estao invalidos ou inativos.',
        });
      }
    } else {
      normalized.professionalIds = [];
    }

    return normalized;
  }

  private async ensureNoAppointmentConflicts(
    tenantId: string,
    input: CreateScheduleBlockInput,
  ) {
    const impactedProfessionalIds = input.appliesToAllProfessionals
      ? (await this.professionalsQuery.listActiveByTenantId(tenantId)).map((item) => item.id)
      : input.professionalIds;

    const dates = this.generateDates(input.startDate, input.endDate ?? input.startDate);
    const datesToValidate = input.isRecurringWeekly
      ? dates.filter((date) => input.recurrenceDays.includes(this.getWeekdayFromDate(date)))
      : dates;

    if (!datesToValidate.length || !impactedProfessionalIds.length) {
      return;
    }

    const startTime = input.startTime ?? '00:00';
    const endTime = input.endTime ?? '23:59';

    for (const date of datesToValidate) {
      const conflictCount = await (this.prismaService as any).tenantAppointment.count({
        where: {
          tenantId,
          professionalId: {
            in: impactedProfessionalIds,
          },
          appointmentDate: date,
          status: {
            not: 'CANCELED',
          },
          startTime: {
            lt: endTime,
          },
          endTime: {
            gt: startTime,
          },
        },
      });

      if (conflictCount > 0) {
        throw new BadRequestException({
          code: 'SCHEDULE_BLOCK_CONFLICTS_WITH_APPOINTMENTS',
          message:
            'Nao e possivel criar este bloqueio porque ja existem agendamentos conflitantes no periodo selecionado.',
        });
      }
    }
  }

  private ensureTenantManager(currentUser: AuthenticatedUser) {
    const role = String(currentUser.tenantRole);

    if (role !== 'OWNER' && role !== 'ADMIN') {
      throw new ForbiddenException({
        code: 'TENANT_MANAGER_REQUIRED',
        message: 'Apenas owner ou administradores do tenant podem gerenciar bloqueios.',
      });
    }
  }

  private today(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate(),
    ).padStart(2, '0')}`;
  }

  private getWeekdayFromDate(date: string) {
    const [year, month, day] = date.split('-').map(Number);
    const index = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    const map = [
      'SUNDAY',
      'MONDAY',
      'TUESDAY',
      'WEDNESDAY',
      'THURSDAY',
      'FRIDAY',
      'SATURDAY',
    ] as const;
    return map[index];
  }

  private generateDates(startDate: string, endDate: string): string[] {
    const dates: string[] = [];
    const current = new Date(`${startDate}T00:00:00`);
    const last = new Date(`${endDate}T00:00:00`);

    while (current <= last) {
      dates.push(
        `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(
          current.getDate(),
        ).padStart(2, '0')}`,
      );
      current.setDate(current.getDate() + 1);
    }

    return dates;
  }

  private toMinutes(value: string): number {
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private rangesOverlap(startA: number, endA: number, startB: number, endB: number) {
    return startA < endB && endA > startB;
  }
}
