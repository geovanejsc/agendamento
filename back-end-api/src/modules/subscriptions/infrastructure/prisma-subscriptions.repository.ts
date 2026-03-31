import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service';
import { SubscriptionsRepositoryPort } from '../contracts/subscriptions-repository.port';
import {
  CreateTenantSubscriptionInput,
  PlanRecord,
  TenantBillingProfile,
  TenantSubscriptionRecord,
  UpdateTenantSubscriptionByExternalIdInput,
} from '../contracts/subscriptions.types';

@Injectable()
export class PrismaSubscriptionsRepository implements SubscriptionsRepositoryPort {
  constructor(private readonly prismaService: PrismaService) {}

  findPlanByCode(code: string): Promise<PlanRecord | null> {
    return (this.prismaService as any).plan.findUnique({
      where: { code },
    });
  }

  findPlanByStripePriceId(stripePriceId: string): Promise<PlanRecord | null> {
    return (this.prismaService as any).plan.findUnique({
      where: { stripePriceId },
    });
  }

  createTenantSubscription(
    input: CreateTenantSubscriptionInput,
  ): Promise<TenantSubscriptionRecord> {
    return (this.prismaService as any).tenantSubscription.create({
      data: {
        tenantId: input.tenantId,
        planId: input.planId,
        externalSubscriptionId: input.externalSubscriptionId,
        status: input.status,
        startedAt: input.startedAt,
        trialEndsAt: input.trialEndsAt,
        currentPeriodStartsAt: input.currentPeriodStartsAt,
        currentPeriodEndsAt: input.currentPeriodEndsAt,
      },
      include: {
        plan: true,
      },
    });
  }

  findLatestTenantSubscription(
    tenantId: string,
  ): Promise<TenantSubscriptionRecord | null> {
    return (this.prismaService as any).tenantSubscription.findFirst({
      where: { tenantId },
      orderBy: [{ createdAt: 'desc' }],
      include: {
        plan: true,
      },
    });
  }

  findSubscriptionByExternalId(
    externalSubscriptionId: string,
  ): Promise<TenantSubscriptionRecord | null> {
    return (this.prismaService as any).tenantSubscription.findFirst({
      where: { externalSubscriptionId },
      include: {
        plan: true,
      },
    });
  }

  async findTenantBillingProfile(
    tenantId: string,
  ): Promise<TenantBillingProfile | null> {
    const tenant = await (this.prismaService as any).tenant.findUnique({
      where: { id: tenantId },
      include: {
        memberships: {
          where: { roleCode: { in: ['OWNER', 'ADMIN'] } },
          include: { user: true, role: true },
          orderBy: { createdAt: 'asc' },
          take: 1,
        },
      },
    });

    if (!tenant || !tenant.memberships?.[0]?.user?.email) {
      return null;
    }

    return {
      tenantId: tenant.id,
      name: tenant.name,
      email: tenant.memberships[0].user.email,
      phone: tenant.phone,
      document: tenant.document,
      stripeCustomerId: tenant.stripeCustomerId,
    };
  }

  async findTenantIdByStripeCustomerId(
    stripeCustomerId: string,
  ): Promise<string | null> {
    const tenant = await (this.prismaService as any).tenant.findUnique({
      where: { stripeCustomerId },
      select: { id: true },
    });

    return tenant?.id ?? null;
  }

  async updateTenantStripeCustomerId(
    tenantId: string,
    stripeCustomerId?: string | null,
  ): Promise<void> {
    await (this.prismaService as any).tenant.update({
      where: { id: tenantId },
      data: { stripeCustomerId },
    });
  }

  async markWebhookEventProcessed(
    eventId: string,
    type: string,
  ): Promise<boolean> {
    try {
      await (this.prismaService as any).billingWebhookEvent.create({
        data: {
          id: eventId,
          type,
        },
      });

      return true;
    } catch {
      return false;
    }
  }

  async updateSubscriptionByExternalId(
    externalSubscriptionId: string,
    input: UpdateTenantSubscriptionByExternalIdInput,
  ): Promise<void> {
    await (this.prismaService as any).tenantSubscription.updateMany({
      where: { externalSubscriptionId },
      data: {
        status: input.status,
        currentPeriodStartsAt: input.currentPeriodStartsAt,
        currentPeriodEndsAt: input.currentPeriodEndsAt,
        canceledAt: input.canceledAt,
      },
    });
  }
}
