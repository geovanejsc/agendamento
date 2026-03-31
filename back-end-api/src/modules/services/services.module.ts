import { Module } from '@nestjs/common';
import { ServicesService } from './application/services.service';
import { PrismaServicesRepository } from './infrastructure/prisma-services.repository';
import { ServicesController } from './presentation/services.controller';
import {
  SERVICES_MANAGEMENT_CONTRACT,
  SERVICES_QUERY_CONTRACT,
  SERVICES_REPOSITORY,
} from './contracts/services.tokens';

@Module({
  controllers: [ServicesController],
  providers: [
    ServicesService,
    PrismaServicesRepository,
    {
      provide: SERVICES_REPOSITORY,
      useExisting: PrismaServicesRepository,
    },
    {
      provide: SERVICES_MANAGEMENT_CONTRACT,
      useExisting: ServicesService,
    },
    {
      provide: SERVICES_QUERY_CONTRACT,
      useExisting: ServicesService,
    },
  ],
  exports: [SERVICES_MANAGEMENT_CONTRACT, SERVICES_QUERY_CONTRACT],
})
export class ServicesModule {}
