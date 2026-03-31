export type StripeCustomerRecord = {
  id: string;
};

export type StripeSetupIntentRecord = {
  id: string;
  clientSecret: string;
  customerId: string;
};

export type StripeCustomerSessionRecord = {
  clientSecret: string;
  customerId: string;
  expiresAt: Date;
};

export type StripeSubscriptionRecord = {
  id: string;
  status: string;
  currentPeriodStart?: Date | null;
  currentPeriodEnd?: Date | null;
};

export type StripeWebhookSubscriptionEvent = {
  id: string;
  type: string;
  subscriptionId?: string;
  customerId?: string;
  priceId?: string;
  status?: string;
  currentPeriodStart?: Date | null;
  currentPeriodEnd?: Date | null;
  canceledAt?: Date | null;
};

export type StripeInvoiceRecord = {
  id: string;
  number?: string | null;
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

export type CreateStripeCustomerInput = {
  name: string;
  email: string;
  phone: string;
  metadata: Record<string, string>;
};

export interface BillingCustomerProviderPort {
  createCustomer(input: CreateStripeCustomerInput): Promise<StripeCustomerRecord>;
  deleteCustomer(customerId: string): Promise<void>;
  createSetupIntent(customerId: string): Promise<StripeSetupIntentRecord>;
  createCustomerSession(customerId: string): Promise<StripeCustomerSessionRecord>;
  createSubscription(input: {
    customerId: string;
    priceId: string;
  }): Promise<StripeSubscriptionRecord>;
  listInvoices(customerId: string): Promise<StripeInvoiceRecord[]>;
  constructWebhookSubscriptionEvent(input: {
    payload: Buffer;
    signature: string;
  }): StripeWebhookSubscriptionEvent;
}
