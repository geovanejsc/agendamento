import { registerAs } from '@nestjs/config';

type EnvRecord = Record<string, string | undefined>;

function required(env: EnvRecord, key: string): string {
  const value = env[key];

  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }

  return value;
}

export function validateEnv(env: EnvRecord): EnvRecord {
  required(env, 'DATABASE_URL');
  required(env, 'SUPABASE_URL');
  required(env, 'SUPABASE_ANON_KEY');
  required(env, 'SUPABASE_SERVICE_ROLE_KEY');
  required(env, 'SUPABASE_JWT_SECRET');
  required(env, 'SUPABASE_RESET_PASSWORD_REDIRECT_URL');
  required(env, 'SUPABASE_EMAIL_REDIRECT_URL');
  required(env, 'SUPABASE_EMAIL_REDIRECT_URL_INVITE');
  required(env, 'SUPABASE_EMAIL_REDIRECT_URL_MAGIC_LINK');

  return env;
}

function isConfiguredStripeValue(value?: string): boolean {
  if (!value?.trim()) {
    return false;
  }

  const normalized = value.trim().toLowerCase();
  return !normalized.includes('your_');
}

export const appConfig = registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3000),
  cors: {
    origins: (process.env.CORS_ALLOWED_ORIGINS ?? 'http://localhost:4200')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  },
  databaseUrl: process.env.DATABASE_URL ?? '',
  supabase: {
    url: process.env.SUPABASE_URL ?? '',
    anonKey: process.env.SUPABASE_ANON_KEY ?? '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
    jwtSecret: process.env.SUPABASE_JWT_SECRET ?? '',
    emailRedirectUrl: process.env.SUPABASE_EMAIL_REDIRECT_URL ?? '',
    resetPasswordRedirectUrl:
      process.env.SUPABASE_RESET_PASSWORD_REDIRECT_URL ?? '',
    inviteRedirectUrl: process.env.SUPABASE_EMAIL_REDIRECT_URL_INVITE ?? '',
    magicLinkRedirectUrl:
      process.env.SUPABASE_EMAIL_REDIRECT_URL_MAGIC_LINK ?? '',
  },
  subscriptions: {
    trialDays: Number(process.env.DAY_OF_TRIAL ?? 7),
    trialPlanCode: process.env.TRIAL_PLAN_CODE ?? 'FREE_TRIAL',
  },
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY ?? '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? '',
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY ?? '',
    pricingTableId: process.env.STRIPE_PRICING_TABLE_ID ?? '',
    enabled:
      process.env.STRIPE_ENABLED === 'true' ||
      isConfiguredStripeValue(process.env.STRIPE_SECRET_KEY),
  },
}));
