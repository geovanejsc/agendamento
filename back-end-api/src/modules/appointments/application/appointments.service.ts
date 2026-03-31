import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { PaginatedResult, PaginationInput } from '../../../shared/types/pagination.types';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { CustomersQueryContract } from '../../customers/contracts/customers-query.contract';
import { CUSTOMERS_QUERY_CONTRACT } from '../../customers/contracts/customers.tokens';
import { ProfessionalsQueryContract } from '../../professionals/contracts/professionals-query.contract';
import { PROFESSIONALS_QUERY_CONTRACT } from '../../professionals/contracts/professionals.tokens';
import { ScheduleBlocksQueryContract } from '../../schedule-blocks/contracts/schedule-blocks-query.contract';
import { SCHEDULE_BLOCKS_QUERY_CONTRACT } from '../../schedule-blocks/contracts/schedule-blocks.tokens';
import { ServicesQueryContract } from '../../services/contracts/services-query.contract';
import { SERVICES_QUERY_CONTRACT } from '../../services/contracts/services.tokens';
import { AppointmentsManagementContract } from '../contracts/appointments-management.contract';
import { AppointmentsRepositoryPort } from '../contracts/appointments-repository.port';
import {
  AgendaRangeBoard,
  AppointmentAvailabilitySlot,
  AppointmentCustomerOption,
  AppointmentProfessionalOption,
  AppointmentRecord,
  AppointmentServiceOption,
  CreateAppointmentInput,
  DailyAgendaBoard,
  UpdateAppointmentInput,
  UpdateAppointmentStatusInput,
} from '../contracts/appointments.types';
import { APPOINTMENTS_REPOSITORY } from '../contracts/appointments.tokens';

const SLOT_STEP_IN_MINUTES = 15;

@Injectable()
export class AppointmentsService implements AppointmentsManagementContract {
  constructor(
    @Inject(APPOINTMENTS_REPOSITORY)
    private readonly appointmentsRepository: AppointmentsRepositoryPort,
    @Inject(CUSTOMERS_QUERY_CONTRACT)
    private readonly customersQuery: CustomersQueryContract,
    @Inject(SERVICES_QUERY_CONTRACT)
    private readonly servicesQuery: ServicesQueryContract,
    @Inject(PROFESSIONALS_QUERY_CONTRACT)
    private readonly professionalsQuery: ProfessionalsQueryContract,
    @Inject(SCHEDULE_BLOCKS_QUERY_CONTRACT)
    private readonly scheduleBlocksQuery: ScheduleBlocksQueryContract,
  ) {}

  listAppointments(
    currentUser: AuthenticatedUser,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<AppointmentRecord>> {
    this.ensureTenantManager(currentUser);
    return this.appointmentsRepository.findManyByTenantId(currentUser.tenantId, pagination);
  }

  async getDailyAgenda(
    currentUser: AuthenticatedUser,
    date: string,
    professionalId?: string,
  ): Promise<DailyAgendaBoard> {
    this.ensureTenantManager(currentUser);
    this.validateDate(date);

    const weekday = this.getWeekdayFromDate(date);
    const professionals = await this.professionalsQuery.listActiveByTenantId(currentUser.tenantId);
    const filteredProfessionals = professionalId
      ? professionals.filter((item) => item.id === professionalId)
      : professionals;

    const boardProfessionals = filteredProfessionals.map((professional) => ({
      id: professional.id,
      name: professional.name,
      workDays: professional.workDays,
      workStartTime: professional.workStartTime,
      workEndTime: professional.workEndTime,
      breakStartTime: professional.breakStartTime,
      breakEndTime: professional.breakEndTime,
      isWorkingDay: professional.workDays.includes(weekday),
    }));

    const appointments = await this.appointmentsRepository.listByDate(
      currentUser.tenantId,
      date,
      professionalId,
    );
    const scheduleBlocks = await this.scheduleBlocksQuery.listOccurrencesForDate(
      currentUser.tenantId,
      date,
      professionalId,
    );

    const timeRanges = boardProfessionals
      .filter((item) => item.isWorkingDay)
      .map((item) => ({
        start: this.toMinutes(item.workStartTime),
        end: this.toMinutes(item.workEndTime),
      }));

    const startMinutes = timeRanges.length
      ? Math.min(...timeRanges.map((item) => item.start))
      : 8 * 60;
    const endMinutes = timeRanges.length
      ? Math.max(...timeRanges.map((item) => item.end))
      : 18 * 60;

    return {
      date,
      weekday,
      startHour: this.fromMinutes(Math.floor(startMinutes / 60) * 60),
      endHour: this.fromMinutes(Math.ceil(endMinutes / 60) * 60),
      professionals: boardProfessionals,
      appointments,
      scheduleBlocks,
    };
  }

  async getAgendaRange(
    currentUser: AuthenticatedUser,
    startDate: string,
    endDate: string,
    professionalId?: string,
  ): Promise<AgendaRangeBoard> {
    this.ensureTenantManager(currentUser);
    this.validateDate(startDate);
    this.validateDate(endDate);

    if (endDate < startDate) {
      throw new BadRequestException({
        code: 'APPOINTMENT_INVALID_DATE_RANGE',
        message: 'A data final deve ser igual ou posterior à data inicial.',
      });
    }

    const professionals = await this.professionalsQuery.listActiveByTenantId(currentUser.tenantId);
    const filteredProfessionals = professionalId
      ? professionals.filter((item) => item.id === professionalId)
      : professionals;

    const appointments = await this.appointmentsRepository.listByDateRange(
      currentUser.tenantId,
      startDate,
      endDate,
      professionalId,
    );

    const scheduleBlocks = await this.listScheduleBlocksForRange(
      currentUser.tenantId,
      startDate,
      endDate,
      professionalId,
    );

    const timeRanges = filteredProfessionals.map((item) => ({
      start: this.toMinutes(item.workStartTime),
      end: this.toMinutes(item.workEndTime),
    }));

    const appointmentRanges = appointments.map((item) => ({
      start: this.toMinutes(item.startTime),
      end: this.toMinutes(item.endTime),
    }));

    const blockRanges = scheduleBlocks.map((item) => ({
      start: this.toMinutes(item.startTime),
      end: this.toMinutes(item.endTime),
    }));

    const mergedRanges = [...timeRanges, ...appointmentRanges, ...blockRanges];
    const startMinutes = mergedRanges.length
      ? Math.min(...mergedRanges.map((item) => item.start))
      : 8 * 60;
    const endMinutes = mergedRanges.length
      ? Math.max(...mergedRanges.map((item) => item.end))
      : 18 * 60;

    return {
      startDate,
      endDate,
      startHour: this.fromMinutes(Math.floor(startMinutes / 60) * 60),
      endHour: this.fromMinutes(Math.ceil(endMinutes / 60) * 60),
      professionals: filteredProfessionals.map((professional) => ({
        id: professional.id,
        name: professional.name,
        workDays: professional.workDays,
        workStartTime: professional.workStartTime,
        workEndTime: professional.workEndTime,
        breakStartTime: professional.breakStartTime,
        breakEndTime: professional.breakEndTime,
      })),
      appointments,
      scheduleBlocks,
    };
  }

  async searchCustomers(
    currentUser: AuthenticatedUser,
    search?: string,
    limit?: number,
  ): Promise<AppointmentCustomerOption[]> {
    this.ensureTenantManager(currentUser);

    const customers = await this.customersQuery.searchByTenantId(
      currentUser.tenantId,
      search,
      limit,
    );

    return customers.map((customer) => ({
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
    }));
  }

  async listActiveServices(
    currentUser: AuthenticatedUser,
  ): Promise<AppointmentServiceOption[]> {
    this.ensureTenantManager(currentUser);

    const services = await this.servicesQuery.listActiveByTenantId(currentUser.tenantId);
    const detailedServices = await this.servicesQuery.findActiveByIds(
      currentUser.tenantId,
      services.map((service) => service.id),
    );

    return detailedServices.map((service) => ({
      id: service.id,
      name: service.name,
      durationInMinutes: service.durationInMinutes,
      priceInCents: service.priceInCents,
    }));
  }

  async listProfessionalsByService(
    currentUser: AuthenticatedUser,
    serviceId: string,
  ): Promise<AppointmentProfessionalOption[]> {
    this.ensureTenantManager(currentUser);

    const professionals = await this.professionalsQuery.listActiveByServiceId(
      currentUser.tenantId,
      serviceId,
    );

    return professionals.map((professional) => ({
      id: professional.id,
      name: professional.name,
      workDays: professional.workDays,
      workStartTime: professional.workStartTime,
      workEndTime: professional.workEndTime,
      breakStartTime: professional.breakStartTime,
      breakEndTime: professional.breakEndTime,
    }));
  }

  async listAvailability(
    currentUser: AuthenticatedUser,
    serviceId: string,
    professionalId: string,
    appointmentDate: string,
  ): Promise<AppointmentAvailabilitySlot[]> {
    this.ensureTenantManager(currentUser);
    this.validateDate(appointmentDate);

    const [service] = await this.servicesQuery.findActiveByIds(currentUser.tenantId, [serviceId]);
    if (!service) {
      throw new BadRequestException({
        code: 'APPOINTMENT_SERVICE_INVALID',
        message: 'O servico selecionado nao esta ativo para este tenant.',
      });
    }

    const professional = await this.professionalsQuery.findActiveByIdAndServiceId(
      currentUser.tenantId,
      professionalId,
      serviceId,
    );

    if (!professional) {
      throw new BadRequestException({
        code: 'APPOINTMENT_PROFESSIONAL_INVALID',
        message: 'O profissional selecionado nao oferece este servico ou esta inativo.',
      });
    }

    const weekday = this.getWeekdayFromDate(appointmentDate);
    if (!professional.workDays.includes(weekday)) {
      return [];
    }

    const busyRanges = await this.appointmentsRepository.listProfessionalAppointmentsForDate(
      currentUser.tenantId,
      professionalId,
      appointmentDate,
    );

    const slots: AppointmentAvailabilitySlot[] = [];
    const workStart = this.toMinutes(professional.workStartTime);
    const workEnd = this.toMinutes(professional.workEndTime);
    const duration = service.durationInMinutes;
    const breakStart =
      professional.breakStartTime ? this.toMinutes(professional.breakStartTime) : null;
    const breakEnd =
      professional.breakEndTime ? this.toMinutes(professional.breakEndTime) : null;
    const todayCutoff = this.getTodayCutoff(appointmentDate);

    for (let cursor = workStart; cursor + duration <= workEnd; cursor += SLOT_STEP_IN_MINUTES) {
      const slotStart = cursor;
      const slotEnd = cursor + duration;

      if (todayCutoff !== null && slotStart <= todayCutoff) {
        continue;
      }

      if (
        breakStart !== null &&
        breakEnd !== null &&
        this.rangesOverlap(slotStart, slotEnd, breakStart, breakEnd)
      ) {
        continue;
      }

      const overlapsBlock = await this.scheduleBlocksQuery.hasConflictForRange(
        currentUser.tenantId,
        professionalId,
        appointmentDate,
        this.fromMinutes(slotStart),
        this.fromMinutes(slotEnd),
      );

      if (overlapsBlock) {
        continue;
      }

      const overlapsBusyRange = busyRanges.some((appointment) =>
        this.rangesOverlap(
          slotStart,
          slotEnd,
          this.toMinutes(appointment.startTime),
          this.toMinutes(appointment.endTime),
        ),
      );

      if (overlapsBusyRange) {
        continue;
      }

      slots.push({
        startTime: this.fromMinutes(slotStart),
        endTime: this.fromMinutes(slotEnd),
        label: `${this.fromMinutes(slotStart)} - ${this.fromMinutes(slotEnd)}`,
      });
    }

    return slots;
  }

  async createAppointment(
    currentUser: AuthenticatedUser,
    input: CreateAppointmentInput,
  ): Promise<AppointmentRecord> {
    return this.saveAppointment(currentUser, input);
  }

  async updateAppointment(
    currentUser: AuthenticatedUser,
    appointmentId: string,
    input: UpdateAppointmentInput,
  ): Promise<AppointmentRecord> {
    this.ensureTenantManager(currentUser);

    const existing = await this.appointmentsRepository.findByIdAndTenantId(
      appointmentId,
      currentUser.tenantId,
    );

    if (!existing) {
      throw new BadRequestException({
        code: 'APPOINTMENT_NOT_FOUND',
        message: 'Agendamento nao encontrado para este tenant.',
      });
    }

    if (existing.status !== 'PENDING' && existing.status !== 'CONFIRMED') {
      throw new BadRequestException({
        code: 'APPOINTMENT_UPDATE_NOT_ALLOWED',
        message: 'Somente agendamentos pendentes ou confirmados podem ser editados.',
      });
    }

    const endTime = await this.validateAndResolveEndTime(currentUser, input, appointmentId);

    return this.appointmentsRepository.updateByIdAndTenantId(appointmentId, currentUser.tenantId, {
      ...input,
      endTime,
    });
  }

  async updateAppointmentStatus(
    currentUser: AuthenticatedUser,
    appointmentId: string,
    input: UpdateAppointmentStatusInput,
  ): Promise<AppointmentRecord> {
    this.ensureTenantManager(currentUser);

    const appointment = await this.appointmentsRepository.findByIdAndTenantId(
      appointmentId,
      currentUser.tenantId,
    );

    if (!appointment) {
      throw new BadRequestException({
        code: 'APPOINTMENT_NOT_FOUND',
        message: 'Agendamento nao encontrado para este tenant.',
      });
    }

    const allowedNextStatuses = this.getAllowedNextStatuses(appointment.status);

    if (!allowedNextStatuses.includes(input.status)) {
      throw new BadRequestException({
        code: 'APPOINTMENT_INVALID_STATUS_TRANSITION',
        message: 'A transicao de status solicitada nao e permitida para este agendamento.',
      });
    }

    return this.appointmentsRepository.updateStatusByIdAndTenantId(
      appointmentId,
      currentUser.tenantId,
      input,
    );
  }

  private async saveAppointment(
    currentUser: AuthenticatedUser,
    input: CreateAppointmentInput,
  ): Promise<AppointmentRecord> {
    this.ensureTenantManager(currentUser);
    const endTime = await this.validateAndResolveEndTime(currentUser, input);

    return this.appointmentsRepository.create(currentUser.tenantId, {
      ...input,
      endTime,
    });
  }

  private async listScheduleBlocksForRange(
    tenantId: string,
    startDate: string,
    endDate: string,
    professionalId?: string,
  ) {
    const dates = this.generateDates(startDate, endDate);
    const blocksByDate = await Promise.all(
      dates.map((date) => this.scheduleBlocksQuery.listOccurrencesForDate(tenantId, date, professionalId)),
    );

    return blocksByDate.flat();
  }

  private ensureTenantManager(currentUser: AuthenticatedUser) {
    const role = String(currentUser.tenantRole);

    if (role !== 'OWNER' && role !== 'ADMIN') {
      throw new ForbiddenException({
        code: 'TENANT_MANAGER_REQUIRED',
        message: 'Apenas owner ou administradores do tenant podem gerenciar agendamentos.',
      });
    }
  }

  private validateDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      throw new BadRequestException({
        code: 'APPOINTMENT_INVALID_DATE',
        message: 'Informe uma data valida no formato YYYY-MM-DD.',
      });
    }
  }

  private validateTime(value: string) {
    if (!/^\d{2}:\d{2}$/.test(value)) {
      throw new BadRequestException({
        code: 'APPOINTMENT_INVALID_TIME',
        message: 'Informe um horario valido no formato HH:mm.',
      });
    }
  }

  private toMinutes(value: string): number {
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private fromMinutes(value: number): string {
    const hours = Math.floor(value / 60)
      .toString()
      .padStart(2, '0');
    const minutes = (value % 60).toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  private rangesOverlap(startA: number, endA: number, startB: number, endB: number): boolean {
    return startA < endB && endA > startB;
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

  private getTodayCutoff(appointmentDate: string): number | null {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate(),
    ).padStart(2, '0')}`;

    if (appointmentDate !== today) {
      return null;
    }

    return now.getHours() * 60 + now.getMinutes();
  }

  private getAllowedNextStatuses(currentStatus: AppointmentRecord['status']): AppointmentRecord['status'][] {
    switch (currentStatus) {
      case 'PENDING':
        return ['CONFIRMED', 'CANCELED'];
      case 'CONFIRMED':
        return ['COMPLETED', 'CANCELED', 'NO_SHOW'];
      case 'COMPLETED':
      case 'CANCELED':
      case 'NO_SHOW':
        return [];
      default:
        return [];
    }
  }

  private async validateAndResolveEndTime(
    currentUser: AuthenticatedUser,
    input: CreateAppointmentInput,
    ignoredAppointmentId?: string,
  ): Promise<string> {
    this.validateDate(input.appointmentDate);
    this.validateTime(input.startTime);

    const customer = await this.customersQuery.findByIdAndTenantId(
      input.customerId,
      currentUser.tenantId,
    );
    if (!customer) {
      throw new BadRequestException({
        code: 'APPOINTMENT_CUSTOMER_NOT_FOUND',
        message: 'Cliente nao encontrado para este tenant.',
      });
    }

    const [service] = await this.servicesQuery.findActiveByIds(currentUser.tenantId, [input.serviceId]);
    if (!service) {
      throw new BadRequestException({
        code: 'APPOINTMENT_SERVICE_INVALID',
        message: 'O servico selecionado nao esta ativo para este tenant.',
      });
    }

    const professional = await this.professionalsQuery.findActiveByIdAndServiceId(
      currentUser.tenantId,
      input.professionalId,
      input.serviceId,
    );
    if (!professional) {
      throw new BadRequestException({
        code: 'APPOINTMENT_PROFESSIONAL_INVALID',
        message: 'O profissional selecionado nao oferece este servico ou esta inativo.',
      });
    }

    const weekday = this.getWeekdayFromDate(input.appointmentDate);
    if (!professional.workDays.includes(weekday)) {
      throw new BadRequestException({
        code: 'APPOINTMENT_PROFESSIONAL_UNAVAILABLE_DAY',
        message: 'O profissional nao atende na data selecionada.',
      });
    }

    const startMinutes = this.toMinutes(input.startTime);
    const endMinutes = startMinutes + service.durationInMinutes;
    const workStart = this.toMinutes(professional.workStartTime);
    const workEnd = this.toMinutes(professional.workEndTime);

    if (startMinutes < workStart || endMinutes > workEnd) {
      throw new BadRequestException({
        code: 'APPOINTMENT_OUTSIDE_WORKING_HOURS',
        message: 'O horario selecionado esta fora da jornada do profissional.',
      });
    }

    if (professional.breakStartTime && professional.breakEndTime) {
      const breakStart = this.toMinutes(professional.breakStartTime);
      const breakEnd = this.toMinutes(professional.breakEndTime);

      if (this.rangesOverlap(startMinutes, endMinutes, breakStart, breakEnd)) {
        throw new BadRequestException({
          code: 'APPOINTMENT_DURING_BREAK',
          message: 'O horario selecionado conflita com o intervalo do profissional.',
        });
      }
    }

    const todayCutoff = this.getTodayCutoff(input.appointmentDate);
    if (todayCutoff !== null && startMinutes <= todayCutoff) {
      throw new BadRequestException({
        code: 'APPOINTMENT_IN_THE_PAST',
        message: 'Nao e possivel agendar em um horario passado.',
      });
    }

    const endTime = this.fromMinutes(endMinutes);

    const blockConflict = await this.scheduleBlocksQuery.hasConflictForRange(
      currentUser.tenantId,
      input.professionalId,
      input.appointmentDate,
      input.startTime,
      endTime,
    );

    if (blockConflict) {
      throw new BadRequestException({
        code: 'APPOINTMENT_SCHEDULE_BLOCK_CONFLICT',
        message: 'Existe um bloqueio de agenda para o profissional neste periodo.',
      });
    }

    const [professionalConflicts, customerConflicts] = await Promise.all([
      this.appointmentsRepository.findProfessionalOverlaps(
        currentUser.tenantId,
        input.professionalId,
        input.appointmentDate,
        input.startTime,
        endTime,
      ),
      this.appointmentsRepository.findCustomerOverlaps(
        currentUser.tenantId,
        input.customerId,
        input.appointmentDate,
        input.startTime,
        endTime,
      ),
    ]);

    const filteredProfessionalConflicts = ignoredAppointmentId
      ? professionalConflicts.filter((item) => item.id !== ignoredAppointmentId)
      : professionalConflicts;
    const filteredCustomerConflicts = ignoredAppointmentId
      ? customerConflicts.filter((item) => item.id !== ignoredAppointmentId)
      : customerConflicts;

    if (filteredProfessionalConflicts.length) {
      throw new BadRequestException({
        code: 'APPOINTMENT_PROFESSIONAL_CONFLICT',
        message: 'O profissional ja possui um agendamento neste horario.',
      });
    }

    if (filteredCustomerConflicts.length) {
      throw new BadRequestException({
        code: 'APPOINTMENT_CUSTOMER_CONFLICT',
        message: 'O cliente ja possui um agendamento neste horario.',
      });
    }

    return endTime;
  }
}
