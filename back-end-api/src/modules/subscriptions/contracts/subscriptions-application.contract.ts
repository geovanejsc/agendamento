import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { PaginatedResult, PaginationInput } from '../../../shared/types/pagination.types';
import {
  BillingSetupIntentView,
  CreatePaidSubscriptionInput,
  PricingTableSessionView,
  TenantInvoiceView,
  TenantSubscriptionView,
} from './subscriptions.types';

export interface SubscriptionsApplicationContract {
  getMySubscription(currentUser: AuthenticatedUser): Promise<TenantSubscriptionView>;
  listMyInvoices(
    currentUser: AuthenticatedUser,
    pagination?: PaginationInput,
  ): Promise<PaginatedResult<TenantInvoiceView>>;
  createCardSetupIntent(
    currentUser: AuthenticatedUser,
  ): Promise<BillingSetupIntentView>;
  createPricingTableSession(
    currentUser: AuthenticatedUser,
  ): Promise<PricingTableSessionView>;
  createPaidSubscription(
    currentUser: AuthenticatedUser,
    input: CreatePaidSubscriptionInput,
  ): Promise<TenantSubscriptionView>;
  handleStripeWebhook(input: {
    rawBody: Buffer;
    signature: string;
  }): Promise<void>;
}
