import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TenantsModule } from '../tenants/tenants.module';
import { UsersService } from './application/users.service';
import { PrismaUsersRepository } from './infrastructure/prisma-users.repository';
import { UsersController } from './presentation/users.controller';
import {
  USERS_MANAGEMENT_CONTRACT,
  USERS_QUERY_SERVICE,
  USERS_REPOSITORY,
} from './contracts/users.tokens';

@Module({
  imports: [forwardRef(() => AuthModule), forwardRef(() => TenantsModule)],
  controllers: [UsersController],
  providers: [
    UsersService,
    PrismaUsersRepository,
    {
      provide: USERS_REPOSITORY,
      useExisting: PrismaUsersRepository,
    },
    {
      provide: USERS_QUERY_SERVICE,
      useExisting: UsersService,
    },
    {
      provide: USERS_MANAGEMENT_CONTRACT,
      useExisting: UsersService,
    },
  ],
  exports: [USERS_QUERY_SERVICE, USERS_MANAGEMENT_CONTRACT],
})
export class UsersModule {}
