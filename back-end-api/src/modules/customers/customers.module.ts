import { Module } from '@nestjs/common';
import { CustomersService } from './application/customers.service';
import { PrismaCustomersRepository } from './infrastructure/prisma-customers.repository';
import { CustomersController } from './presentation/customers.controller';
import {
  CUSTOMERS_MANAGEMENT_CONTRACT,
  CUSTOMERS_QUERY_CONTRACT,
  CUSTOMERS_REPOSITORY,
} from './contracts/customers.tokens';

@Module({
  controllers: [CustomersController],
  providers: [
    CustomersService,
    PrismaCustomersRepository,
    {
      provide: CUSTOMERS_REPOSITORY,
      useExisting: PrismaCustomersRepository,
    },
    {
      provide: CUSTOMERS_MANAGEMENT_CONTRACT,
      useExisting: CustomersService,
    },
    {
      provide: CUSTOMERS_QUERY_CONTRACT,
      useExisting: CustomersService,
    },
  ],
  exports: [CUSTOMERS_MANAGEMENT_CONTRACT, CUSTOMERS_QUERY_CONTRACT],
})
export class CustomersModule {}
