import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../../shared/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../../shared/dto/pagination-query.dto';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { ProfessionalsQueryContract } from '../../professionals/contracts/professionals-query.contract';
import { PROFESSIONALS_QUERY_CONTRACT } from '../../professionals/contracts/professionals.tokens';
import { toScheduleBlockResponse } from '../contracts/schedule-blocks.mapper';
import { ScheduleBlocksManagementContract } from '../contracts/schedule-blocks-management.contract';
import { SCHEDULE_BLOCKS_MANAGEMENT_CONTRACT } from '../contracts/schedule-blocks.tokens';
import { CreateScheduleBlockDto } from './dto/create-schedule-block.dto';
import { UpdateScheduleBlockDto } from './dto/update-schedule-block.dto';

@Controller('schedule-blocks')
export class ScheduleBlocksController {
  constructor(
    @Inject(SCHEDULE_BLOCKS_MANAGEMENT_CONTRACT)
    private readonly scheduleBlocksManagement: ScheduleBlocksManagementContract,
    @Inject(PROFESSIONALS_QUERY_CONTRACT)
    private readonly professionalsQuery: ProfessionalsQueryContract,
  ) {}

  @Get()
  async list(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query() query: PaginationQueryDto,
  ) {
    const result = await this.scheduleBlocksManagement.listScheduleBlocks(currentUser, query);

    return {
      ...result,
      items: result.items.map(toScheduleBlockResponse),
    };
  }

  @Get('professionals')
  async listProfessionals(@CurrentUser() currentUser: AuthenticatedUser) {
    const professionals = await this.professionalsQuery.listActiveByTenantId(currentUser.tenantId);
    return professionals.map((item) => ({
      id: item.id,
      name: item.name,
    }));
  }

  @Post()
  async create(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() body: CreateScheduleBlockDto,
  ) {
    const block = await this.scheduleBlocksManagement.createScheduleBlock(currentUser, body);
    return toScheduleBlockResponse(block);
  }

  @Patch(':blockId')
  async update(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('blockId') blockId: string,
    @Body() body: UpdateScheduleBlockDto,
  ) {
    const block = await this.scheduleBlocksManagement.updateScheduleBlock(
      currentUser,
      blockId,
      body,
    );
    return toScheduleBlockResponse(block);
  }

  @Delete(':blockId')
  async remove(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('blockId') blockId: string,
  ) {
    await this.scheduleBlocksManagement.deleteScheduleBlock(currentUser, blockId);
    return { ok: true };
  }
}
