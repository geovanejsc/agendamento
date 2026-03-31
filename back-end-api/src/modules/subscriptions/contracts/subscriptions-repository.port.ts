import {
  CreateTenantSubscriptionInput,
  PlanRecord,
  TenantBillingProfile,
  TenantSubscriptionRecord,
  UpdateTenantSubscriptionByExternalIdInput,
} from './subscriptions.types';

export interface SubscriptionsRepositoryPort {
  findPlanByCode(code: string): Promise<PlanRecord | null>;
  findPlanByStripePriceId(stripePriceId: string): Promise<PlanRecord | null>;
  createTenantSubscription(
    input: CreateTenantSubscriptionInput,
  ): Promise<TenantSubscriptionRecord>;
  findLatestTenantSubscription(
    tenantId: string,
  ): Promise<TenantSubscriptionRecord | null>;
  findTenantBillingProfile(tenantId: string): Promise<TenantBillingProfile | null>;
  findTenantIdByStripeCustomerId(stripeCustomerId: string): Promise<string | null>;
  findSubscriptionByExternalId(
    externalSubscriptionId: string,
  ): Promise<TenantSubscriptionRecord | null>;
  updateTenantStripeCustomerId(
    tenantId: string,
    stripeCustomerId?: string | null,
  ): Promise<void>;
  markWebhookEventProcessed(eventId: string, type: string): Promise<boolean>;
  updateSubscriptionByExternalId(
    externalSubscriptionId: string,
    input: UpdateTenantSubscriptionByExternalIdInput,
  ): Promise<void>;
}
