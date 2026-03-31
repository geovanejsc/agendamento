import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { ConfigService } from '@nestjs/config';
import {
  BillingCustomerProviderPort,
  CreateStripeCustomerInput,
  StripeCustomerRecord,
  StripeCustomerSessionRecord,
  StripeInvoiceRecord,
  StripeSetupIntentRecord,
  StripeSubscriptionRecord,
  StripeWebhookSubscriptionEvent,
} from '../contracts/billing-customer-provider.port';

@Injectable()
export class StripeBillingCustomerProviderAdapter
  implements BillingCustomerProviderPort
{
  private readonly stripe: Stripe;

  constructor(private readonly configService: ConfigService) {
    this.stripe = new Stripe(
      this.configService.getOrThrow<string>('app.stripe.secretKey'),
    );
  }

  async createCustomer(
    input: CreateStripeCustomerInput,
  ): Promise<StripeCustomerRecord> {
    const customer = await this.stripe.customers.create({
      name: input.name,
      email: input.email,
      phone: input.phone,
      metadata: input.metadata,
    });

    return {
      id: customer.id,
    };
  }

  async deleteCustomer(customerId: string): Promise<void> {
    await this.stripe.customers.del(customerId);
  }

  async createSetupIntent(
    customerId: string,
  ): Promise<StripeSetupIntentRecord> {
    const setupIntent = await this.stripe.setupIntents.create({
      customer: customerId,
      payment_method_types: ['card'],
      usage: 'off_session',
      automatic_payment_methods: {
        enabled: true,
        allow_redirects: 'never',
      },
    });

    if (!setupIntent.client_secret) {
      throw new Error('Stripe setup intent was created without client secret.');
    }

    return {
      id: setupIntent.id,
      customerId,
      clientSecret: setupIntent.client_secret,
    };
  }

  async createCustomerSession(
    customerId: string,
  ): Promise<StripeCustomerSessionRecord> {
    const customerSession = await (this.stripe as any).customerSessions.create({
      customer: customerId,
      components: {
        pricing_table: {
          enabled: true,
        },
      },
    });

    if (!customerSession?.client_secret) {
      throw new Error('Stripe customer session was created without client secret.');
    }

    return {
      clientSecret: customerSession.client_secret,
      customerId,
      expiresAt: new Date(customerSession.expires_at * 1000),
    };
  }

  async createSubscription(input: {
    customerId: string;
    priceId: string;
  }): Promise<StripeSubscriptionRecord> {
    const subscription = await this.stripe.subscriptions.create({
      customer: input.customerId,
      items: [{ price: input.priceId }],
      payment_behavior: 'default_incomplete',
      collection_method: 'charge_automatically',
      expand: ['latest_invoice.payment_intent'],
    });

    return {
      id: subscription.id,
      status: subscription.status,
      currentPeriodStart: subscription.items.data[0]?.current_period_start
        ? new Date(subscription.items.data[0].current_period_start * 1000)
        : null,
      currentPeriodEnd: subscription.items.data[0]?.current_period_end
        ? new Date(subscription.items.data[0].current_period_end * 1000)
        : null,
    };
  }

  async listInvoices(customerId: string): Promise<StripeInvoiceRecord[]> {
    const invoices = await this.stripe.invoices.list({
      customer: customerId,
      limit: 50,
    });

    return invoices.data.map((invoice) => ({
      id: invoice.id,
      number: invoice.number,
      status: invoice.status,
      currency: invoice.currency,
      amountDueInCents: invoice.amount_due,
      amountPaidInCents: invoice.amount_paid,
      amountRemainingInCents: invoice.amount_remaining,
      hostedInvoiceUrl: invoice.hosted_invoice_url,
      invoicePdfUrl: invoice.invoice_pdf,
      createdAt: new Date(invoice.created * 1000),
      dueAt: invoice.due_date ? new Date(invoice.due_date * 1000) : null,
      paidAt: invoice.status_transitions.paid_at
        ? new Date(invoice.status_transitions.paid_at * 1000)
        : null,
    }));
  }

  constructWebhookSubscriptionEvent(input: {
    payload: Buffer;
    signature: string;
  }): StripeWebhookSubscriptionEvent {
    const webhookSecret = this.configService.getOrThrow<string>(
      'app.stripe.webhookSecret',
    );

    const event = this.stripe.webhooks.constructEvent(
      input.payload,
      input.signature,
      webhookSecret,
    );

    const subscriptionObject =
      event.data.object &&
      'object' in event.data.object &&
      event.data.object.object === 'subscription'
        ? (event.data.object as Stripe.Subscription)
        : null;

    const invoiceObject =
      event.data.object &&
      'object' in event.data.object &&
      event.data.object.object === 'invoice'
        ? (event.data.object as unknown as { subscription?: unknown })
        : null;

    const invoiceSubscriptionId =
      typeof invoiceObject?.subscription === 'string'
        ? invoiceObject.subscription
        : null;

    const currentPeriodStart = subscriptionObject?.items.data[0]?.current_period_start
      ? new Date(subscriptionObject.items.data[0].current_period_start * 1000)
      : null;
    const currentPeriodEnd = subscriptionObject?.items.data[0]?.current_period_end
      ? new Date(subscriptionObject.items.data[0].current_period_end * 1000)
      : null;
    const canceledAt = subscriptionObject?.canceled_at
      ? new Date(subscriptionObject.canceled_at * 1000)
      : null;

    return {
      id: event.id,
      type: event.type,
      subscriptionId: subscriptionObject?.id ?? invoiceSubscriptionId ?? undefined,
      customerId:
        typeof subscriptionObject?.customer === 'string'
          ? subscriptionObject.customer
          : undefined,
      priceId: subscriptionObject?.items.data[0]?.price?.id,
      status: subscriptionObject?.status,
      currentPeriodStart,
      currentPeriodEnd,
      canceledAt,
    };
  }
}
