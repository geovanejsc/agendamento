import { Module } from '@nestjs/common';
import { ServicesModule } from '../services/services.module';
import { ProfessionalsService } from './application/professionals.service';
import { PrismaProfessionalsRepository } from './infrastructure/prisma-professionals.repository';
import { ProfessionalsController } from './presentation/professionals.controller';
import {
  PROFESSIONALS_MANAGEMENT_CONTRACT,
  PROFESSIONALS_QUERY_CONTRACT,
  PROFESSIONALS_REPOSITORY,
} from './contracts/professionals.tokens';

@Module({
  imports: [ServicesModule],
  controllers: [ProfessionalsController],
  providers: [
    ProfessionalsService,
    PrismaProfessionalsRepository,
    {
      provide: PROFESSIONALS_REPOSITORY,
      useExisting: PrismaProfessionalsRepository,
    },
    {
      provide: PROFESSIONALS_MANAGEMENT_CONTRACT,
      useExisting: ProfessionalsService,
    },
    {
      provide: PROFESSIONALS_QUERY_CONTRACT,
      useExisting: ProfessionalsService,
    },
  ],
  exports: [PROFESSIONALS_QUERY_CONTRACT, PROFESSIONALS_MANAGEMENT_CONTRACT],
})
export class ProfessionalsModule {}
