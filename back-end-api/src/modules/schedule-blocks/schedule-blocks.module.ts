import { Module } from '@nestjs/common';
import { ProfessionalsModule } from '../professionals/professionals.module';
import { ScheduleBlocksService } from './application/schedule-blocks.service';
import { PrismaScheduleBlocksRepository } from './infrastructure/prisma-schedule-blocks.repository';
import { ScheduleBlocksController } from './presentation/schedule-blocks.controller';
import {
  SCHEDULE_BLOCKS_MANAGEMENT_CONTRACT,
  SCHEDULE_BLOCKS_QUERY_CONTRACT,
  SCHEDULE_BLOCKS_REPOSITORY,
} from './contracts/schedule-blocks.tokens';

@Module({
  imports: [ProfessionalsModule],
  controllers: [ScheduleBlocksController],
  providers: [
    ScheduleBlocksService,
    PrismaScheduleBlocksRepository,
    {
      provide: SCHEDULE_BLOCKS_REPOSITORY,
      useExisting: PrismaScheduleBlocksRepository,
    },
    {
      provide: SCHEDULE_BLOCKS_MANAGEMENT_CONTRACT,
      useExisting: ScheduleBlocksService,
    },
    {
      provide: SCHEDULE_BLOCKS_QUERY_CONTRACT,
      useExisting: ScheduleBlocksService,
    },
  ],
  exports: [SCHEDULE_BLOCKS_QUERY_CONTRACT, SCHEDULE_BLOCKS_MANAGEMENT_CONTRACT],
})
export class ScheduleBlocksModule {}
