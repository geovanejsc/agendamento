import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../../shared/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../../shared/dto/pagination-query.dto';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { AppointmentsManagementContract } from '../contracts/appointments-management.contract';
import {
  toAgendaRangeResponse,
  toAppointmentAvailabilitySlotResponse,
  toAppointmentCustomerOptionResponse,
  toAppointmentProfessionalOptionResponse,
  toAppointmentResponse,
  toAppointmentServiceOptionResponse,
  toDailyAgendaResponse,
} from '../contracts/appointments.mapper';
import { APPOINTMENTS_MANAGEMENT_CONTRACT } from '../contracts/appointments.tokens';
import { AppointmentAvailabilityQueryDto } from './dto/appointment-availability-query.dto';
import { AgendaRangeQueryDto } from './dto/agenda-range-query.dto';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { DailyAgendaQueryDto } from './dto/daily-agenda-query.dto';
import { SearchAppointmentCustomersDto } from './dto/search-appointment-customers.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';

@Controller('appointments')
export class AppointmentsController {
  constructor(
    @Inject(APPOINTMENTS_MANAGEMENT_CONTRACT)
    private readonly appointmentsManagement: AppointmentsManagementContract,
  ) {}

  @Get()
  async list(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query() query: PaginationQueryDto,
  ) {
    const result = await this.appointmentsManagement.listAppointments(currentUser, query);

    return {
      ...result,
      items: result.items.map(toAppointmentResponse),
    };
  }

  @Get('daily-agenda')
  async dailyAgenda(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query() query: DailyAgendaQueryDto,
  ) {
    const board = await this.appointmentsManagement.getDailyAgenda(
      currentUser,
      query.date,
      query.professionalId,
    );
    return toDailyAgendaResponse(board);
  }

  @Get('agenda-range')
  async agendaRange(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query() query: AgendaRangeQueryDto,
  ) {
    const board = await this.appointmentsManagement.getAgendaRange(
      currentUser,
      query.startDate,
      query.endDate,
      query.professionalId,
    );
    return toAgendaRangeResponse(board);
  }

  @Get('customers')
  async searchCustomers(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query() query: SearchAppointmentCustomersDto,
  ) {
    const items = await this.appointmentsManagement.searchCustomers(
      currentUser,
      query.search,
      query.limit,
    );
    return items.map(toAppointmentCustomerOptionResponse);
  }

  @Get('services')
  async listActiveServices(@CurrentUser() currentUser: AuthenticatedUser) {
    const items = await this.appointmentsManagement.listActiveServices(currentUser);
    return items.map(toAppointmentServiceOptionResponse);
  }

  @Get('services/:serviceId/professionals')
  async listProfessionalsByService(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('serviceId') serviceId: string,
  ) {
    const items = await this.appointmentsManagement.listProfessionalsByService(
      currentUser,
      serviceId,
    );
    return items.map(toAppointmentProfessionalOptionResponse);
  }

  @Get('availability')
  async listAvailability(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query() query: AppointmentAvailabilityQueryDto,
  ) {
    const items = await this.appointmentsManagement.listAvailability(
      currentUser,
      query.serviceId,
      query.professionalId,
      query.appointmentDate,
    );
    return items.map(toAppointmentAvailabilitySlotResponse);
  }

  @Post()
  async create(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() body: CreateAppointmentDto,
  ) {
    const appointment = await this.appointmentsManagement.createAppointment(currentUser, body);
    return toAppointmentResponse(appointment);
  }

  @Patch(':appointmentId')
  async update(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('appointmentId') appointmentId: string,
    @Body() body: UpdateAppointmentDto,
  ) {
    const appointment = await this.appointmentsManagement.updateAppointment(
      currentUser,
      appointmentId,
      body,
    );
    return toAppointmentResponse(appointment);
  }

  @Patch(':appointmentId/status')
  async updateStatus(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('appointmentId') appointmentId: string,
    @Body() body: UpdateAppointmentStatusDto,
  ) {
    const appointment = await this.appointmentsManagement.updateAppointmentStatus(
      currentUser,
      appointmentId,
      body,
    );
    return toAppointmentResponse(appointment);
  }
}
