import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../../shared/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../../shared/dto/pagination-query.dto';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { toServiceResponse } from '../contracts/services.mapper';
import { ServicesManagementContract } from '../contracts/services-management.contract';
import { SERVICES_MANAGEMENT_CONTRACT } from '../contracts/services.tokens';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

@Controller('services')
export class ServicesController {
  constructor(
    @Inject(SERVICES_MANAGEMENT_CONTRACT)
    private readonly servicesManagement: ServicesManagementContract,
  ) {}

  @Post()
  async create(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() body: CreateServiceDto,
  ) {
    const service = await this.servicesManagement.createTenantService(currentUser, body);
    return toServiceResponse(service);
  }

  @Get()
  async list(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query() query: PaginationQueryDto,
  ) {
    const services = await this.servicesManagement.listTenantServices(currentUser, query);

    return {
      ...services,
      items: services.items.map(toServiceResponse),
    };
  }

  @Get(':serviceId')
  async getById(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('serviceId') serviceId: string,
  ) {
    const service = await this.servicesManagement.getTenantService(currentUser, serviceId);
    return toServiceResponse(service);
  }

  @Patch(':serviceId')
  async update(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('serviceId') serviceId: string,
    @Body() body: UpdateServiceDto,
  ) {
    const service = await this.servicesManagement.updateTenantService(
      currentUser,
      serviceId,
      body,
    );
    return toServiceResponse(service);
  }
}
