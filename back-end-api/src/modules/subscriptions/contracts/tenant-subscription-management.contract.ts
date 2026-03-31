export type ProvisionTenantBillingInput = {
  tenantId: string;
  name: string;
  email: string;
  phone: string;
  document: string;
};

export type PreparedInitialBilling = {
  stripeCustomerId?: string | null;
  trialPlanId: string;
  startedAt: Date;
  trialEndsAt: Date;
  currentPeriodStartsAt: Date;
  currentPeriodEndsAt: Date;
};

export interface TenantSubscriptionManagementContract {
  provisionInitialBilling(input: ProvisionTenantBillingInput): Promise<void>;
  prepareInitialBilling(
    input: ProvisionTenantBillingInput,
  ): Promise<PreparedInitialBilling>;
  rollbackInitialBilling(stripeCustomerId: string): Promise<void>;
}
