export type PlanInterval = 'TRIAL' | 'MONTHLY' | 'YEARLY';

export type TenantSubscriptionStatus =
  | 'TRIALING'
  | 'ACTIVE'
  | 'PAST_DUE'
  | 'CANCELED'
  | 'EXPIRED';

export type TenantBillingProfile = {
  tenantId: string;
  name: string;
  email: string;
  phone: string;
  document: string;
  stripeCustomerId?: string | null;
};

export type BillingSetupIntentView = {
  customerId: string;
  setupIntentId: string;
  clientSecret: string;
};

export type PricingTableSessionView = {
  pricingTableId: string;
  publishableKey: string;
  customerSessionClientSecret: string;
  customerId: string;
  customerEmail: string;
  expiresAt: Date;
};

export type TenantInvoiceView = {
  invoiceId: string;
  invoiceNumber?: string | null;
  status?: string | null;
  currency: string;
  amountDueInCents: number;
  amountPaidInCents: number;
  amountRemainingInCents: number;
  hostedInvoiceUrl?: string | null;
  invoicePdfUrl?: string | null;
  createdAt: Date;
  dueAt?: Date | null;
  paidAt?: Date | null;
};

export type CreatePaidSubscriptionInput = {
  planCode: string;
};

export type PlanRecord = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  priceInCents: number;
  currency: string;
  interval: PlanInterval;
  stripePriceId?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type TenantSubscriptionRecord = {
  id: string;
  tenantId: string;
  planId: string;
  externalSubscriptionId?: string | null;
  status: TenantSubscriptionStatus;
  startedAt: Date;
  trialEndsAt?: Date | null;
  currentPeriodStartsAt?: Date | null;
  currentPeriodEndsAt?: Date | null;
  canceledAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  plan: PlanRecord;
};

export type CreateTenantSubscriptionInput = {
  tenantId: string;
  planId: string;
  externalSubscriptionId?: string;
  status: TenantSubscriptionStatus;
  startedAt: Date;
  trialEndsAt?: Date;
  currentPeriodStartsAt?: Date;
  currentPeriodEndsAt?: Date;
};

export type UpdateTenantSubscriptionByExternalIdInput = {
  status: TenantSubscriptionStatus;
  currentPeriodStartsAt?: Date | null;
  currentPeriodEndsAt?: Date | null;
  canceledAt?: Date | null;
};

export type TenantAccessSnapshot = {
  tenantId: string;
  subscriptionId: string;
  status: TenantSubscriptionStatus;
  planCode: string;
  planName: string;
  trialEndsAt?: Date | null;
  currentPeriodEndsAt?: Date | null;
};

export type TenantSubscriptionView = {
  subscriptionId: string;
  tenantId: string;
  status: TenantSubscriptionStatus;
  accessGranted: boolean;
  plan: {
    id: string;
    code: string;
    name: string;
    description?: string | null;
    interval: PlanInterval;
    priceInCents: number;
    currency: string;
    stripePriceId?: string | null;
  };
  billing: {
    stripeCustomerId?: string | null;
  };
  startedAt: Date;
  trialEndsAt?: Date | null;
  currentPeriodStartsAt?: Date | null;
  currentPeriodEndsAt?: Date | null;
  canceledAt?: Date | null;
};
