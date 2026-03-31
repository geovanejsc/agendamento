import { PrismaClient } from '@prisma/client';
import bootstrapConfig from './bootstrap.config';

const prisma = new PrismaClient();

async function main() {
  validateBootstrapConfig();

  const plans = bootstrapConfig.subscriptions.plans;
  const roles = bootstrapConfig.access.roles;

  for (const role of roles) {
    await (prisma as any).role.upsert({
      where: { code: role.code },
      update: {
        name: role.name,
        description: role.description,
        isSystem: role.isSystem ?? true,
        isAssignable: role.isAssignable ?? true,
      },
      create: {
        code: role.code,
        name: role.name,
        description: role.description,
        isSystem: role.isSystem ?? true,
        isAssignable: role.isAssignable ?? true,
      },
    });
  }

  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { code: plan.code },
      update: {
        name: plan.name,
        description: plan.description,
        priceInCents: plan.priceInCents,
        currency: plan.currency,
        interval: plan.interval,
        stripePriceId: plan.stripePriceId?.trim() ? plan.stripePriceId.trim() : null,
        isActive: plan.isActive ?? true,
      },
      create: {
        code: plan.code,
        name: plan.name,
        description: plan.description,
        priceInCents: plan.priceInCents,
        currency: plan.currency,
        interval: plan.interval,
        stripePriceId: plan.stripePriceId?.trim() ? plan.stripePriceId.trim() : null,
        isActive: plan.isActive ?? true,
      },
    });
  }

  console.log(`[seed] ${roles.length} role(s) sincronizada(s).`);
  console.log(`[seed] ${plans.length} plano(s) sincronizado(s).`);
}

function validateBootstrapConfig() {
  const roles = bootstrapConfig.access.roles;
  const roleCodes = new Set<string>();

  for (const role of roles) {
    if (!role.code?.trim()) {
      throw new Error('[seed] Toda role precisa de code.');
    }

    if (roleCodes.has(role.code)) {
      throw new Error(`[seed] Role duplicada no bootstrap: ${role.code}.`);
    }

    roleCodes.add(role.code);
  }

  const planCodes = new Set(bootstrapConfig.subscriptions.plans.map((plan) => plan.code));

  if (bootstrapConfig.subscriptions.trial.enabled) {
    if (!bootstrapConfig.subscriptions.trial.planCode?.trim()) {
      throw new Error('[seed] subscriptions.trial.planCode e obrigatorio quando trial.enabled=true.');
    }

    if (!planCodes.has(bootstrapConfig.subscriptions.trial.planCode)) {
      throw new Error(
        `[seed] O plano de trial ${bootstrapConfig.subscriptions.trial.planCode} nao existe em subscriptions.plans.`,
      );
    }
  }
}

main()
  .catch((error) => {
    console.error('[seed] Falha ao executar o seed bootstrap.');
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
