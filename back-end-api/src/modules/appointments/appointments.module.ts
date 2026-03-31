import { Module } from '@nestjs/common';
import { CustomersModule } from '../customers/customers.module';
import { ProfessionalsModule } from '../professionals/professionals.module';
import { ScheduleBlocksModule } from '../schedule-blocks/schedule-blocks.module';
import { ServicesModule } from '../services/services.module';
import { AppointmentsService } from './application/appointments.service';
import { PrismaAppointmentsRepository } from './infrastructure/prisma-appointments.repository';
import { AppointmentsController } from './presentation/appointments.controller';
import {
  APPOINTMENTS_MANAGEMENT_CONTRACT,
  APPOINTMENTS_REPOSITORY,
} from './contracts/appointments.tokens';

@Module({
  imports: [CustomersModule, ServicesModule, ProfessionalsModule, ScheduleBlocksModule],
  controllers: [AppointmentsController],
  providers: [
    AppointmentsService,
    PrismaAppointmentsRepository,
    {
      provide: APPOINTMENTS_REPOSITORY,
      useExisting: PrismaAppointmentsRepository,
    },
    {
      provide: APPOINTMENTS_MANAGEMENT_CONTRACT,
      useExisting: AppointmentsService,
    },
  ],
})
export class AppointmentsModule {}
