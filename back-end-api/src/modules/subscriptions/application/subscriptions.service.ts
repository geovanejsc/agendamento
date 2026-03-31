import {
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { normalizePagination, PaginatedResult, PaginationInput, toPaginatedResult } from '../../../shared/types/pagination.types';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { BillingCustomerProviderPort } from '../contracts/billing-customer-provider.port';
import { SubscriptionsApplicationContract } from '../contracts/subscriptions-application.contract';
import { SubscriptionsRepositoryPort } from '../contracts/subscriptions-repository.port';
import { TenantAccessResolverContract } from '../contracts/tenant-access-resolver.contract';
import {
  PreparedInitialBilling,
  ProvisionTenantBillingInput,
  TenantSubscriptionManagementContract,
} from '../contracts/tenant-subscription-management.contract';
import {
  BILLING_CUSTOMER_PROVIDER,
  SUBSCRIPTIONS_REPOSITORY,
} from '../contracts/subscriptions.tokens';
import {
  BillingSetupIntentView,
  CreatePaidSubscriptionInput,
  PricingTableSessionView,
  TenantAccessSnapshot,
  TenantBillingProfile,
  TenantInvoiceView,
  TenantSubscriptionRecord,
  TenantSubscriptionStatus,
  TenantSubscriptionView,
} from '../contracts/subscriptions.types';
import {
  toTenantInvoiceView,
  toTenantSubscriptionView,
} from '../contracts/subscriptions.mapper';

@Injectable()
export class SubscriptionsService
  implements
    TenantSubscriptionManagementContract,
    TenantAccessResolverContract,
    SubscriptionsApplicationContract
{
  private readonly logger = new Logger(SubscriptionsService.name);

  constructor(
    @Inject(SUBSCRIPTIONS_REPOSITORY)
    private readonly subscriptionsRepository: SubscriptionsRepositoryPort,
    @Inject(BILLING_CUSTOMER_PROVIDER)
    private readonly billingCustomerProvider: BillingCustomerProviderPort,
    private readonly configService: ConfigService,
  ) {}

  async provisionInitialBilling(
    input: ProvisionTenantBillingInput,
  ): Promise<void> {
    const prepared = await this.prepareInitialBilling(input);

    await this.subscriptionsRepository.updateTenantStripeCustomerId(
      input.tenantId,
      prepared.stripeCustomerId,
    );

    await this.subscriptionsRepository.createTenantSubscription({
      tenantId: input.tenantId,
      planId: prepared.trialPlanId,
      status: 'TRIALING',
      startedAt: prepared.startedAt,
      trialEndsAt: prepared.trialEndsAt,
      currentPeriodStartsAt: prepared.currentPeriodStartsAt,
      currentPeriodEndsAt: prepared.currentPeriodEndsAt,
    });
  }

  async prepareInitialBilling(
    input: ProvisionTenantBillingInput,
  ): Promise<PreparedInitialBilling> {
    const profile = await this.ensureTenantBillingProfile(input.tenantId, input);
    const stripeEnabled = this.configService.get<boolean>('app.stripe.enabled', false);

    const stripeCustomerId = stripeEnabled
      ? profile.stripeCustomerId
        ? profile.stripeCustomerId
        : (
            await this.billingCustomerProvider.createCustomer({
              name: profile.name,
              email: profile.email,
              phone: profile.phone,
              metadata: {
                tenantId: profile.tenantId,
                document: profile.document,
              },
            })
          ).id
      : null;

    const trialPlanCode = this.configService.get<string>(
      'app.subscriptions.trialPlanCode',
      'FREE_TRIAL',
    );
    const trialPlan = await this.subscriptionsRepository.findPlanByCode(
      trialPlanCode,
    );

    if (!trialPlan || !trialPlan.isActive) {
      throw new NotFoundException({
        code: 'TRIAL_PLAN_NOT_FOUND',
        message: 'Plano de trial nao encontrado ou inativo.',
      });
    }

    const startedAt = new Date();
    const trialDays = this.configService.get<number>(
      'app.subscriptions.trialDays',
      7,
    );
    const trialEndsAt = new Date(startedAt);
    trialEndsAt.setDate(trialEndsAt.getDate() + trialDays);

    return {
      stripeCustomerId,
      trialPlanId: trialPlan.id,
      startedAt,
      trialEndsAt,
      currentPeriodStartsAt: startedAt,
      currentPeriodEndsAt: trialEndsAt,
    };
  }

  async rollbackInitialBilling(stripeCustomerId: string): Promise<void> {
    try {
      await this.billingCustomerProvider.deleteCustomer(stripeCustomerId);
    } catch (error) {
      this.logger.warn(
        `Failed to rollback Stripe customer ${stripeCustomerId}`,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }

  async getMySubscription(
    currentUser: AuthenticatedUser,
  ): Promise<TenantSubscriptionView> {
    this.requireOwner(currentUser);

    const subscription = await this.requireTenantSubscription(currentUser.tenantId);
    const billingProfile = await this.subscriptionsRepository.findTenantBillingProfile(
      currentUser.tenantId,
    );

    return toTenantSubscriptionView(
      subscription,
      billingProfile?.stripeCustomerId ?? null,
    );
  }

  async listMyInvoices(
    currentUser: AuthenticatedUser,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<TenantInvoiceView>> {
    this.requireOwner(currentUser);

    const billingProfile =
      await this.subscriptionsRepository.findTenantBillingProfile(
        currentUser.tenantId,
      );

    if (!billingProfile?.stripeCustomerId) {
      throw new NotFoundException({
        code: 'STRIPE_CUSTOMER_NOT_FOUND',
        message: 'Customer Stripe do tenant nao encontrado.',
      });
    }

    const invoices = await this.billingCustomerProvider.listInvoices(
      billingProfile.stripeCustomerId,
    );

    const { skip, pageSize } = normalizePagination(pagination);
    const mappedInvoices = invoices.map(toTenantInvoiceView);
    const items = mappedInvoices.slice(skip, skip + pageSize);

    return toPaginatedResult(items, mappedInvoices.length, pagination);
  }

  async createPricingTableSession(
    currentUser: AuthenticatedUser,
  ): Promise<PricingTableSessionView> {
    this.requireOwner(currentUser);

    const pricingTableId = this.configService.get<string>('app.stripe.pricingTableId');
    const publishableKey = this.configService.get<string>('app.stripe.publishableKey');

    if (!pricingTableId || !publishableKey) {
      throw new NotFoundException({
        code: 'STRIPE_PRICING_TABLE_NOT_CONFIGURED',
        message: 'Pricing table do Stripe nao configurada.',
      });
    }

    const billingProfile = await this.subscriptionsRepository.findTenantBillingProfile(
      currentUser.tenantId,
    );

    if (!billingProfile?.stripeCustomerId) {
      throw new NotFoundException({
        code: 'STRIPE_CUSTOMER_NOT_FOUND',
        message: 'Customer Stripe do tenant nao encontrado.',
      });
    }

    const customerSession = await this.billingCustomerProvider.createCustomerSession(
      billingProfile.stripeCustomerId,
    );

    return {
      pricingTableId,
      publishableKey,
      customerSessionClientSecret: customerSession.clientSecret,
      customerId: billingProfile.stripeCustomerId,
      customerEmail: billingProfile.email,
      expiresAt: customerSession.expiresAt,
    };
  }

  async createCardSetupIntent(
    currentUser: AuthenticatedUser,
  ): Promise<BillingSetupIntentView> {
    this.requireOwner(currentUser);

    const billingProfile = await this.subscriptionsRepository.findTenantBillingProfile(
      currentUser.tenantId,
    );

    if (!billingProfile?.stripeCustomerId) {
      throw new NotFoundException({
        code: 'STRIPE_CUSTOMER_NOT_FOUND',
        message: 'Customer Stripe do tenant nao encontrado.',
      });
    }

    const setupIntent = await this.billingCustomerProvider.createSetupIntent(
      billingProfile.stripeCustomerId,
    );

    return {
      customerId: setupIntent.customerId,
      setupIntentId: setupIntent.id,
      clientSecret: setupIntent.clientSecret,
    };
  }

  async createPaidSubscription(
    currentUser: AuthenticatedUser,
    input: CreatePaidSubscriptionInput,
  ): Promise<TenantSubscriptionView> {
    this.requireOwner(currentUser);

    const billingProfile = await this.subscriptionsRepository.findTenantBillingProfile(
      currentUser.tenantId,
    );

    if (!billingProfile?.stripeCustomerId) {
      throw new NotFoundException({
        code: 'STRIPE_CUSTOMER_NOT_FOUND',
        message: 'Customer Stripe do tenant nao encontrado.',
      });
    }

    const plan = await this.subscriptionsRepository.findPlanByCode(input.planCode);

    if (!plan || !plan.isActive || !plan.stripePriceId) {
      throw new NotFoundException({
        code: 'PLAN_NOT_AVAILABLE',
        message: 'Plano nao encontrado, inativo ou sem price configurado no Stripe.',
      });
    }

    const stripeSubscription = await this.billingCustomerProvider.createSubscription({
      customerId: billingProfile.stripeCustomerId,
      priceId: plan.stripePriceId,
    });

    const localStatus = this.mapStripeStatusToLocalStatus(stripeSubscription.status);

    const subscription = await this.subscriptionsRepository.createTenantSubscription({
      tenantId: currentUser.tenantId,
      planId: plan.id,
      externalSubscriptionId: stripeSubscription.id,
      status: localStatus,
      startedAt: new Date(),
      currentPeriodStartsAt: stripeSubscription.currentPeriodStart ?? undefined,
      currentPeriodEndsAt: stripeSubscription.currentPeriodEnd ?? undefined,
    });

    return toTenantSubscriptionView(
      subscription,
      billingProfile.stripeCustomerId,
    );
  }

  async handleStripeWebhook(input: {
    rawBody: Buffer;
    signature: string;
  }): Promise<void> {
    const event = this.billingCustomerProvider.constructWebhookSubscriptionEvent({
      payload: input.rawBody,
      signature: input.signature,
    });

    const shouldProcess = await this.subscriptionsRepository.markWebhookEventProcessed(
      event.id,
      event.type,
    );

    if (!shouldProcess) {
      return;
    }

    if (!event.subscriptionId) {
      return;
    }

    if (
      event.type === 'customer.subscription.created' ||
      event.type === 'customer.subscription.updated' ||
      event.type === 'customer.subscription.deleted' ||
      event.type === 'invoice.payment_failed' ||
      event.type === 'invoice.paid'
    ) {
      const mappedStatus = this.mapStripeStatusToLocalStatus(event.status);
      const existingSubscription =
        await this.subscriptionsRepository.findSubscriptionByExternalId(
          event.subscriptionId,
        );

      if (existingSubscription) {
        await this.subscriptionsRepository.updateSubscriptionByExternalId(
          event.subscriptionId,
          {
            status: mappedStatus,
            currentPeriodStartsAt: event.currentPeriodStart,
            currentPeriodEndsAt: event.currentPeriodEnd,
            canceledAt: event.canceledAt,
          },
        );
        return;
      }

      if (!event.customerId || !event.priceId) {
        return;
      }

      const tenantId = await this.subscriptionsRepository.findTenantIdByStripeCustomerId(
        event.customerId,
      );
      const plan = await this.subscriptionsRepository.findPlanByStripePriceId(
        event.priceId,
      );

      if (!tenantId || !plan) {
        this.logger.warn(
          `Unable to create local subscription from webhook. customerId=${event.customerId} priceId=${event.priceId}`,
        );
        return;
      }

      await this.subscriptionsRepository.createTenantSubscription({
        tenantId,
        planId: plan.id,
        externalSubscriptionId: event.subscriptionId,
        status: mappedStatus,
        startedAt: event.currentPeriodStart ?? new Date(),
        currentPeriodStartsAt: event.currentPeriodStart ?? undefined,
        currentPeriodEndsAt: event.currentPeriodEnd ?? undefined,
      });
    }
  }

  async ensureTenantAccess(tenantId: string): Promise<TenantAccessSnapshot> {
    const subscription = await this.requireTenantSubscription(tenantId);
    const now = new Date();

    if (
      subscription.status === 'TRIALING' &&
      subscription.trialEndsAt &&
      subscription.trialEndsAt >= now
    ) {
      return this.toAccessSnapshot(subscription);
    }

    if (
      subscription.status === 'ACTIVE' &&
      (!subscription.currentPeriodEndsAt || subscription.currentPeriodEndsAt >= now)
    ) {
      return this.toAccessSnapshot(subscription);
    }

    if (subscription.status === 'PAST_DUE') {
      throw new ForbiddenException({
        code: 'TENANT_SUBSCRIPTION_PAST_DUE',
        message: 'O tenant esta em debito e o acesso foi bloqueado.',
      });
    }

    if (
      subscription.status === 'TRIALING' &&
      subscription.trialEndsAt &&
      subscription.trialEndsAt < now
    ) {
      throw new ForbiddenException({
        code: 'TENANT_TRIAL_EXPIRED',
        message: 'O periodo de trial expirou e o acesso foi bloqueado.',
      });
    }

    throw new ForbiddenException({
      code: 'TENANT_SUBSCRIPTION_INACTIVE',
      message: 'O tenant nao possui um plano ativo para acessar o sistema.',
    });
  }

  private async ensureTenantBillingProfile(
    tenantId: string,
    fallback: ProvisionTenantBillingInput,
  ): Promise<TenantBillingProfile> {
    const billingProfile = await this.subscriptionsRepository.findTenantBillingProfile(
      tenantId,
    );

    return (
      billingProfile ?? {
        tenantId,
        name: fallback.name,
        email: fallback.email,
        phone: fallback.phone,
        document: fallback.document,
        stripeCustomerId: null,
      }
    );
  }

  private async requireTenantSubscription(
    tenantId: string,
  ): Promise<TenantSubscriptionRecord> {
    const subscription =
      await this.subscriptionsRepository.findLatestTenantSubscription(tenantId);

    if (!subscription) {
      throw new ForbiddenException({
        code: 'TENANT_SUBSCRIPTION_REQUIRED',
        message: 'O tenant nao possui assinatura valida.',
      });
    }

    return subscription;
  }

  private requireOwner(currentUser: AuthenticatedUser): void {
    if (String(currentUser.tenantRole) !== 'OWNER') {
      throw new ForbiddenException({
        code: 'TENANT_OWNER_REQUIRED',
        message: 'Apenas o owner do tenant pode acessar as configuracoes de assinatura.',
      });
    }
  }

  private mapStripeStatusToLocalStatus(
    stripeStatus?: string,
  ): TenantSubscriptionStatus {
    switch (stripeStatus) {
      case 'trialing':
        return 'TRIALING';
      case 'active':
        return 'ACTIVE';
      case 'past_due':
      case 'incomplete':
      case 'incomplete_expired':
        return 'PAST_DUE';
      case 'canceled':
      case 'unpaid':
        return 'CANCELED';
      default:
        return 'PAST_DUE';
    }
  }

  private toAccessSnapshot(subscription: {
    id: string;
    tenantId: string;
    status: TenantSubscriptionStatus;
    plan: { code: string; name: string };
    trialEndsAt?: Date | null;
    currentPeriodEndsAt?: Date | null;
  }): TenantAccessSnapshot {
    return {
      tenantId: subscription.tenantId,
      subscriptionId: subscription.id,
      status: subscription.status,
      planCode: subscription.plan.code,
      planName: subscription.plan.name,
      trialEndsAt: subscription.trialEndsAt,
      currentPeriodEndsAt: subscription.currentPeriodEndsAt,
    };
  }
}
