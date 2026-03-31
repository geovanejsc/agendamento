export type SubscriptionStatus = 'TRIALING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED' | 'EXPIRED';

export interface SubscriptionView {
  subscriptionId: string;
  tenantId: string;
  status: SubscriptionStatus;
  accessGranted: boolean;
  plan: {
    id: string;
    code: string;
    name: string;
    description?: string | null;
    interval: 'TRIAL' | 'MONTHLY' | 'YEARLY';
    priceInCents: number;
    currency: string;
  };
  billing: {
    stripeCustomerId?: string | null;
  };
  startedAt: string;
  trialEndsAt?: string | null;
  currentPeriodStartsAt?: string | null;
  currentPeriodEndsAt?: string | null;
  canceledAt?: string | null;
}

export interface InvoiceView {
  invoiceId: string;
  invoiceNumber?: string | null;
  status?: string | null;
  currency: string;
  amountDueInCents: number;
  amountPaidInCents: number;
  amountRemainingInCents: number;
  hostedInvoiceUrl?: string | null;
  invoicePdfUrl?: string | null;
  createdAt: string;
  dueAt?: string | null;
  paidAt?: string | null;
}

export interface PricingTableSessionView {
  pricingTableId: string;
  publishableKey: string;
  customerSessionClientSecret: string;
  customerId: string;
  customerEmail: string;
  expiresAt: string;
}

export interface ListInvoicesParams {
  page?: number;
  pageSize?: number;
}
