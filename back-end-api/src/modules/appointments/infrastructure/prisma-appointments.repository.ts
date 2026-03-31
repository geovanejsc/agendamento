import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service';
import {
  normalizePagination,
  PaginatedResult,
  PaginationInput,
  toPaginatedResult,
} from '../../../shared/types/pagination.types';
import { AppointmentsRepositoryPort } from '../contracts/appointments-repository.port';
import {
  AppointmentOverlapRecord,
  AppointmentRecord,
  CreateAppointmentInput,
  DailyAgendaEntry,
  UpdateAppointmentInput,
  UpdateAppointmentStatusInput,
} from '../contracts/appointments.types';

@Injectable()
export class PrismaAppointmentsRepository implements AppointmentsRepositoryPort {
  constructor(private readonly prismaService: PrismaService) {}

  async create(
    tenantId: string,
    input: CreateAppointmentInput & { endTime: string },
  ): Promise<AppointmentRecord> {
    const appointment = await (this.prismaService as any).tenantAppointment.create({
      data: {
        tenantId,
        customerId: input.customerId,
        serviceId: input.serviceId,
        professionalId: input.professionalId,
        appointmentDate: input.appointmentDate,
        startTime: input.startTime,
        endTime: input.endTime,
        status: 'PENDING',
      },
      include: this.includeRelations(),
    });

    return this.toRecord(appointment);
  }

  async findManyByTenantId(
    tenantId: string,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<AppointmentRecord>> {
    const { skip, pageSize } = normalizePagination(pagination);

    const [totalItems, items] = await (this.prismaService as any).$transaction([
      (this.prismaService as any).tenantAppointment.count({
        where: { tenantId },
      }),
      (this.prismaService as any).tenantAppointment.findMany({
        where: { tenantId },
        orderBy: [{ appointmentDate: 'desc' }, { startTime: 'desc' }],
        skip,
        take: pageSize,
        include: this.includeRelations(),
      }),
    ]);

    return toPaginatedResult(items.map((item: any) => this.toRecord(item)), totalItems, pagination);
  }

  async listByDate(
    tenantId: string,
    appointmentDate: string,
    professionalId?: string,
  ): Promise<DailyAgendaEntry[]> {
    const items = await (this.prismaService as any).tenantAppointment.findMany({
      where: {
        tenantId,
        appointmentDate,
        ...(professionalId ? { professionalId } : {}),
      },
      orderBy: [{ startTime: 'asc' }],
      include: this.includeRelations(),
    });

    return items.map((item: any) => ({
      id: item.id,
      appointmentDate: item.appointmentDate,
      startTime: item.startTime,
      endTime: item.endTime,
      status: item.status,
      customer: {
        id: item.customer.id,
        name: item.customer.name,
        phone: item.customer.phone,
      },
      service: {
        id: item.service.id,
        name: item.service.name,
        durationInMinutes: item.service.durationInMinutes,
        priceInCents: item.service.priceInCents,
      },
      professionalId: item.professionalId,
    }));
  }

  async listByDateRange(
    tenantId: string,
    startDate: string,
    endDate: string,
    professionalId?: string,
  ): Promise<DailyAgendaEntry[]> {
    const items = await (this.prismaService as any).tenantAppointment.findMany({
      where: {
        tenantId,
        appointmentDate: {
          gte: startDate,
          lte: endDate,
        },
        ...(professionalId ? { professionalId } : {}),
      },
      orderBy: [{ appointmentDate: 'asc' }, { startTime: 'asc' }],
      include: this.includeRelations(),
    });

    return items.map((item: any) => ({
      id: item.id,
      appointmentDate: item.appointmentDate,
      startTime: item.startTime,
      endTime: item.endTime,
      status: item.status,
      customer: {
        id: item.customer.id,
        name: item.customer.name,
        phone: item.customer.phone,
      },
      service: {
        id: item.service.id,
        name: item.service.name,
        durationInMinutes: item.service.durationInMinutes,
        priceInCents: item.service.priceInCents,
      },
      professionalId: item.professionalId,
    }));
  }

  async findByIdAndTenantId(
    appointmentId: string,
    tenantId: string,
  ): Promise<AppointmentRecord | null> {
    const item = await (this.prismaService as any).tenantAppointment.findFirst({
      where: {
        id: appointmentId,
        tenantId,
      },
      include: this.includeRelations(),
    });

    return item ? this.toRecord(item) : null;
  }

  async updateStatusByIdAndTenantId(
    appointmentId: string,
    tenantId: string,
    input: UpdateAppointmentStatusInput,
  ): Promise<AppointmentRecord> {
    await (this.prismaService as any).tenantAppointment.updateMany({
      where: {
        id: appointmentId,
        tenantId,
      },
      data: {
        status: input.status,
      },
    });

    const updated = await this.findByIdAndTenantId(appointmentId, tenantId);

    if (!updated) {
      throw new Error('Updated tenant appointment not found');
    }

    return updated;
  }

  async updateByIdAndTenantId(
    appointmentId: string,
    tenantId: string,
    input: UpdateAppointmentInput & { endTime: string },
  ): Promise<AppointmentRecord> {
    await (this.prismaService as any).tenantAppointment.updateMany({
      where: {
        id: appointmentId,
        tenantId,
      },
      data: {
        customerId: input.customerId,
        serviceId: input.serviceId,
        professionalId: input.professionalId,
        appointmentDate: input.appointmentDate,
        startTime: input.startTime,
        endTime: input.endTime,
      },
    });

    const updated = await this.findByIdAndTenantId(appointmentId, tenantId);

    if (!updated) {
      throw new Error('Updated tenant appointment not found');
    }

    return updated;
  }

  findProfessionalOverlaps(
    tenantId: string,
    professionalId: string,
    appointmentDate: string,
    startTime: string,
    endTime: string,
  ): Promise<AppointmentOverlapRecord[]> {
    return this.findOverlaps('professionalId', tenantId, professionalId, appointmentDate, startTime, endTime);
  }

  findCustomerOverlaps(
    tenantId: string,
    customerId: string,
    appointmentDate: string,
    startTime: string,
    endTime: string,
  ): Promise<AppointmentOverlapRecord[]> {
    return this.findOverlaps('customerId', tenantId, customerId, appointmentDate, startTime, endTime);
  }

  listProfessionalAppointmentsForDate(
    tenantId: string,
    professionalId: string,
    appointmentDate: string,
  ): Promise<AppointmentOverlapRecord[]> {
    return (this.prismaService as any).tenantAppointment.findMany({
      where: {
        tenantId,
        professionalId,
        appointmentDate,
        status: {
          not: 'CANCELED',
        },
      },
      select: {
        id: true,
        appointmentDate: true,
        startTime: true,
        endTime: true,
        status: true,
      },
      orderBy: [{ startTime: 'asc' }],
    });
  }

  private findOverlaps(
    field: 'professionalId' | 'customerId',
    tenantId: string,
    id: string,
    appointmentDate: string,
    startTime: string,
    endTime: string,
  ): Promise<AppointmentOverlapRecord[]> {
    return (this.prismaService as any).tenantAppointment.findMany({
      where: {
        tenantId,
        [field]: id,
        appointmentDate,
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
      select: {
        id: true,
        appointmentDate: true,
        startTime: true,
        endTime: true,
        status: true,
      },
    });
  }

  private includeRelations() {
    return {
      customer: true,
      service: true,
      professional: true,
    };
  }

  private toRecord(appointment: any): AppointmentRecord {
    return {
      id: appointment.id,
      tenantId: appointment.tenantId,
      appointmentDate: appointment.appointmentDate,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      status: appointment.status,
      createdAt: appointment.createdAt,
      updatedAt: appointment.updatedAt,
      customer: {
        id: appointment.customer.id,
        name: appointment.customer.name,
        phone: appointment.customer.phone,
      },
      service: {
        id: appointment.service.id,
        name: appointment.service.name,
        durationInMinutes: appointment.service.durationInMinutes,
        priceInCents: appointment.service.priceInCents,
        status: appointment.service.status,
      },
      professional: {
        id: appointment.professional.id,
        name: appointment.professional.name,
        workDays: appointment.professional.workDays,
        workStartTime: appointment.professional.workStartTime,
        workEndTime: appointment.professional.workEndTime,
        breakStartTime: appointment.professional.breakStartTime,
        breakEndTime: appointment.professional.breakEndTime,
        status: appointment.professional.status,
      },
    };
  }
}
