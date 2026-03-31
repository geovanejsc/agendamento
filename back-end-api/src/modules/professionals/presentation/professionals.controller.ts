import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../../shared/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../../shared/dto/pagination-query.dto';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { ServicesQueryContract } from '../../services/contracts/services-query.contract';
import { SERVICES_QUERY_CONTRACT } from '../../services/contracts/services.tokens';
import { toProfessionalResponse } from '../contracts/professionals.mapper';
import { ProfessionalsManagementContract } from '../contracts/professionals-management.contract';
import { PROFESSIONALS_MANAGEMENT_CONTRACT } from '../contracts/professionals.tokens';
import { CreateProfessionalDto } from './dto/create-professional.dto';
import { UpdateProfessionalDto } from './dto/update-professional.dto';

@Controller('professionals')
export class ProfessionalsController {
  constructor(
    @Inject(PROFESSIONALS_MANAGEMENT_CONTRACT)
    private readonly professionalsManagement: ProfessionalsManagementContract,
    @Inject(SERVICES_QUERY_CONTRACT)
    private readonly servicesQuery: ServicesQueryContract,
  ) {}

  @Post()
  async create(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() body: CreateProfessionalDto,
  ) {
    const professional = await this.professionalsManagement.createProfessional(currentUser, body);
    return toProfessionalResponse(professional);
  }

  @Get()
  async list(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query() query: PaginationQueryDto,
  ) {
    const result = await this.professionalsManagement.listProfessionals(currentUser, query);

    return {
      ...result,
      items: result.items.map(toProfessionalResponse),
    };
  }

  @Get('active-services')
  async listActiveServices(@CurrentUser() currentUser: AuthenticatedUser) {
    return this.servicesQuery.listActiveByTenantId(currentUser.tenantId);
  }

  @Get(':professionalId')
  async getById(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('professionalId') professionalId: string,
  ) {
    const professional = await this.professionalsManagement.getProfessional(
      currentUser,
      professionalId,
    );
    return toProfessionalResponse(professional);
  }

  @Patch(':professionalId')
  async update(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('professionalId') professionalId: string,
    @Body() body: UpdateProfessionalDto,
  ) {
    const professional = await this.professionalsManagement.updateProfessional(
      currentUser,
      professionalId,
      body,
    );
    return toProfessionalResponse(professional);
  }
}
