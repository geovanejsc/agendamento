import { StripeInvoiceRecord } from './billing-customer-provider.port';
import {
  TenantInvoiceView,
  TenantSubscriptionRecord,
  TenantSubscriptionView,
} from './subscriptions.types';

export function toTenantSubscriptionView(
  subscription: TenantSubscriptionRecord,
  stripeCustomerId?: string | null,
): TenantSubscriptionView {
  return {
    subscriptionId: subscription.id,
    tenantId: subscription.tenantId,
    status: subscription.status,
    accessGranted: subscription.status === 'TRIALING' || subscription.status === 'ACTIVE',
    plan: {
      id: subscription.plan.id,
      code: subscription.plan.code,
      name: subscription.plan.name,
      description: subscription.plan.description,
      interval: subscription.plan.interval,
      priceInCents: subscription.plan.priceInCents,
      currency: subscription.plan.currency,
    },
    billing: {
      stripeCustomerId,
    },
    startedAt: subscription.startedAt,
    trialEndsAt: subscription.trialEndsAt,
    currentPeriodStartsAt: subscription.currentPeriodStartsAt,
    currentPeriodEndsAt: subscription.currentPeriodEndsAt,
    canceledAt: subscription.canceledAt,
  };
}

export function toTenantInvoiceView(
  invoice: StripeInvoiceRecord,
): TenantInvoiceView {
  return {
    invoiceId: invoice.id,
    invoiceNumber: invoice.number,
    status: invoice.status,
    currency: invoice.currency,
    amountDueInCents: invoice.amountDueInCents,
    amountPaidInCents: invoice.amountPaidInCents,
    amountRemainingInCents: invoice.amountRemainingInCents,
    hostedInvoiceUrl: invoice.hostedInvoiceUrl,
    invoicePdfUrl: invoice.invoicePdfUrl,
    createdAt: invoice.createdAt,
    dueAt: invoice.dueAt,
    paidAt: invoice.paidAt,
  };
}
