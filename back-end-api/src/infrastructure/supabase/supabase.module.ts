import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';
import {
  SUPABASE_ANON_CLIENT,
  SUPABASE_SERVICE_CLIENT,
} from './supabase.constants';
import { SupabaseAuthService } from './supabase.service';

@Global()
@Module({
  providers: [
    {
      provide: SUPABASE_SERVICE_CLIENT,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        createClient(
          configService.getOrThrow<string>('app.supabase.url'),
          configService.getOrThrow<string>('app.supabase.serviceRoleKey'),
          {
            auth: {
              autoRefreshToken: false,
              persistSession: false,
            },
          },
        ),
    },
    {
      provide: SUPABASE_ANON_CLIENT,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        createClient(
          configService.getOrThrow<string>('app.supabase.url'),
          configService.getOrThrow<string>('app.supabase.anonKey'),
          {
            auth: {
              autoRefreshToken: false,
              persistSession: false,
            },
          },
        ),
    },
    SupabaseAuthService,
  ],
  exports: [
    SUPABASE_SERVICE_CLIENT,
    SUPABASE_ANON_CLIENT,
    SupabaseAuthService,
  ],
})
export class SupabaseModule {}
