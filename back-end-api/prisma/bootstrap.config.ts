import { PlanInterval } from '@prisma/client';

export type BootstrapPlanSeed = {
  code: string;
  name: string;
  description?: string;
  priceInCents: number;
  currency: string;
  interval: PlanInterval;
  stripePriceId?: string;
  isActive?: boolean;
};

export type BootstrapRoleSeed = {
  code: string;
  name: string;
  description?: string;
  isSystem?: boolean;
  isAssignable?: boolean;
};

const bootstrapConfig = {
  subscriptions: {
    trial: {
      enabled: true,
      days: 7,
      planCode: 'FREE_TRIAL',
    },
    plans: [
      {
        code: 'FREE_TRIAL',
        name: 'Teste Grátis',
        description: 'Teste grátis por 7 dias.',
        priceInCents: 0,
        currency: 'BRL',
        interval: PlanInterval.TRIAL,
        isActive: true,
      },
      {
        code: 'INICIAL',
        name: 'Inicial',
        description: 'Plano inicial de 0 a 5 profissionais.',
        priceInCents: 99,
        currency: 'BRL',
        interval: PlanInterval.MONTHLY,
        stripePriceId: '',
        isActive: true,
      },
      {
        code: 'MASTER',
        name: 'Master',
        description: 'Plano master.',
        priceInCents: 150,
        currency: 'BRL',
        interval: PlanInterval.MONTHLY,
        stripePriceId: '',
        isActive: true,
      },
    ] satisfies BootstrapPlanSeed[],
  },
  access: {
    roles: [
      {
        code: 'DONO',
        name: 'Dono',
        description: 'Papel dono da empresa.',
        isSystem: true,
        isAssignable: false,
      },
      {
        code: 'MANEGER',
        name: 'Gerente',
        description: 'Papel Gerente da empresa.',
        isSystem: true,
        isAssignable: true,
      },
      {
        code: 'FRONTDESK',
        name: 'Recepcionista',
        description: 'Papel Recepcionista da empresa.',
        isSystem: true,
        isAssignable: true,
      },
      {
      code: 'PROFESSIONAL',
        name: 'Profissional',
        description: 'Papel profissional da empresa.',
        isSystem: true,
        isAssignable: true,
      },
    ] satisfies BootstrapRoleSeed[],
  },
} as const;

export default bootstrapConfig;
