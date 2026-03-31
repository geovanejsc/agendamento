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
import { SERVICES_QUERY_CONTRACT } from '../../services/contracts/services.tokens';
import { ServicesQueryContract } from '../../services/contracts/services-query.contract';
import { ProfessionalsManagementContract } from '../contracts/professionals-management.contract';
import { ProfessionalsQueryContract } from '../contracts/professionals-query.contract';
import { ProfessionalsRepositoryPort } from '../contracts/professionals-repository.port';
import {
  CreateProfessionalInput,
  ProfessionalRecord,
  UpdateProfessionalInput,
} from '../contracts/professionals.types';
import { PROFESSIONALS_REPOSITORY } from '../contracts/professionals.tokens';

@Injectable()
export class ProfessionalsService
  implements ProfessionalsManagementContract, ProfessionalsQueryContract
{
  constructor(
    @Inject(PROFESSIONALS_REPOSITORY)
    private readonly professionalsRepository: ProfessionalsRepositoryPort,
    @Inject(SERVICES_QUERY_CONTRACT)
    private readonly servicesQuery: ServicesQueryContract,
  ) {}

  async createProfessional(
    currentUser: AuthenticatedUser,
    input: CreateProfessionalInput,
  ): Promise<ProfessionalRecord> {
    this.ensureTenantManager(currentUser);
    this.validateSchedule(input);
    await this.validateServiceIds(currentUser.tenantId, input.serviceIds);

    try {
      return await this.professionalsRepository.create(currentUser.tenantId, input);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException({
          code: 'PROFESSIONAL_ALREADY_EXISTS',
          message: 'Já existe um profissional com este nome neste tenant.',
        });
      }

      throw error;
    }
  }

  listProfessionals(
    currentUser: AuthenticatedUser,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<ProfessionalRecord>> {
    this.ensureTenantManager(currentUser);
    return this.professionalsRepository.findManyByTenantId(currentUser.tenantId, pagination);
  }

  async getProfessional(
    currentUser: AuthenticatedUser,
    professionalId: string,
  ): Promise<ProfessionalRecord> {
    this.ensureTenantManager(currentUser);

    const professional = await this.professionalsRepository.findByIdAndTenantId(
      professionalId,
      currentUser.tenantId,
    );

    if (!professional) {
      throw new NotFoundException({
        code: 'PROFESSIONAL_NOT_FOUND',
        message: 'Profissional não encontrado para este tenant.',
      });
    }

    return professional;
  }

  listActiveByTenantId(tenantId: string) {
    return this.professionalsRepository.listActiveByTenantId(tenantId);
  }

  listActiveByServiceId(tenantId: string, serviceId: string) {
    return this.professionalsRepository.listActiveByServiceId(tenantId, serviceId);
  }

  findActiveByIdAndServiceId(
    tenantId: string,
    professionalId: string,
    serviceId: string,
  ) {
    return this.professionalsRepository.findActiveByIdAndServiceId(
      tenantId,
      professionalId,
      serviceId,
    );
  }

  async updateProfessional(
    currentUser: AuthenticatedUser,
    professionalId: string,
    input: UpdateProfessionalInput,
  ): Promise<ProfessionalRecord> {
    this.ensureTenantManager(currentUser);

    const existing = await this.professionalsRepository.findByIdAndTenantId(
      professionalId,
      currentUser.tenantId,
    );

    if (!existing) {
      throw new NotFoundException({
        code: 'PROFESSIONAL_NOT_FOUND',
        message: 'Profissional não encontrado para este tenant.',
      });
    }

    const merged: CreateProfessionalInput = {
      name: input.name ?? existing.name,
      serviceIds: input.serviceIds ?? existing.specialties.map((item) => item.serviceId),
      workDays: input.workDays ?? existing.workDays,
      workStartTime: input.workStartTime ?? existing.workStartTime,
      workEndTime: input.workEndTime ?? existing.workEndTime,
      breakStartTime:
        input.breakStartTime !== undefined ? input.breakStartTime : existing.breakStartTime,
      breakEndTime:
        input.breakEndTime !== undefined ? input.breakEndTime : existing.breakEndTime,
      status: input.status ?? existing.status,
    };

    this.validateSchedule(merged);
    await this.validateServiceIds(currentUser.tenantId, merged.serviceIds);

    try {
      return await this.professionalsRepository.updateByIdAndTenantId(
        professionalId,
        currentUser.tenantId,
        input,
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException({
          code: 'PROFESSIONAL_ALREADY_EXISTS',
          message: 'Já existe um profissional com este nome neste tenant.',
        });
      }

      throw error;
    }
  }

  private async validateServiceIds(tenantId: string, serviceIds: string[]) {
    const uniqueServiceIds = Array.from(new Set(serviceIds));

    if (!uniqueServiceIds.length) {
      throw new BadRequestException({
        code: 'PROFESSIONAL_SERVICES_REQUIRED',
        message: 'Selecione ao menos um serviço ativo para o profissional.',
      });
    }

    const activeServices = await this.servicesQuery.findActiveByIds(tenantId, uniqueServiceIds);

    if (activeServices.length !== uniqueServiceIds.length) {
      throw new BadRequestException({
        code: 'PROFESSIONAL_INVALID_SERVICES',
        message: 'Um ou mais serviços selecionados são inválidos ou estão inativos.',
      });
    }
  }

  private validateSchedule(input: {
    workDays: string[];
    workStartTime: string;
    workEndTime: string;
    breakStartTime?: string | null;
    breakEndTime?: string | null;
  }) {
    if (!input.workDays.length) {
      throw new BadRequestException({
        code: 'PROFESSIONAL_WORK_DAYS_REQUIRED',
        message: 'Selecione ao menos um dia de atendimento.',
      });
    }

    if (input.workStartTime >= input.workEndTime) {
      throw new BadRequestException({
        code: 'PROFESSIONAL_INVALID_WORK_RANGE',
        message: 'O horário de início deve ser anterior ao horário de fim.',
      });
    }

    const hasBreakStart = !!input.breakStartTime;
    const hasBreakEnd = !!input.breakEndTime;

    if (hasBreakStart !== hasBreakEnd) {
      throw new BadRequestException({
        code: 'PROFESSIONAL_INVALID_BREAK_RANGE',
        message: 'Informe início e fim do intervalo, ou deixe ambos vazios.',
      });
    }

    if (hasBreakStart && hasBreakEnd) {
      if (input.breakStartTime! >= input.breakEndTime!) {
        throw new BadRequestException({
          code: 'PROFESSIONAL_INVALID_BREAK_RANGE',
          message: 'O início do intervalo deve ser anterior ao fim do intervalo.',
        });
      }

      if (
        input.breakStartTime! <= input.workStartTime ||
        input.breakEndTime! >= input.workEndTime
      ) {
        throw new BadRequestException({
          code: 'PROFESSIONAL_INVALID_BREAK_RANGE',
          message: 'O intervalo deve estar dentro do horário de atendimento.',
        });
      }
    }
  }

  private ensureTenantManager(currentUser: AuthenticatedUser) {
    const role = String(currentUser.tenantRole);

    if (role !== 'OWNER' && role !== 'ADMIN') {
      throw new ForbiddenException({
        code: 'TENANT_MANAGER_REQUIRED',
        message: 'Apenas owner ou administradores do tenant podem gerenciar profissionais.',
      });
    }
  }
}
