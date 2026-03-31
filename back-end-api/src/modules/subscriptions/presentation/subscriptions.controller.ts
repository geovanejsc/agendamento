import { Body, Controller, Get, Headers, Inject, Post, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { CurrentUser } from '../../../shared/decorators/current-user.decorator';
import { AllowInactiveTenantAccess } from '../../../shared/decorators/allow-inactive-tenant-access.decorator';
import { Public } from '../../../shared/decorators/public.decorator';
import { PaginationQueryDto } from '../../../shared/dto/pagination-query.dto';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { SubscriptionsApplicationContract } from '../contracts/subscriptions-application.contract';
import { SUBSCRIPTIONS_APPLICATION_CONTRACT } from '../contracts/subscriptions.tokens';
import { CreatePaidSubscriptionDto } from './create-paid-subscription.dto';

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(
    @Inject(SUBSCRIPTIONS_APPLICATION_CONTRACT)
    private readonly subscriptionsApplication: SubscriptionsApplicationContract,
  ) {}

  @AllowInactiveTenantAccess()
  @Get('me')
  async getMySubscription(@CurrentUser() currentUser: AuthenticatedUser) {
    return this.subscriptionsApplication.getMySubscription(currentUser);
  }

  @AllowInactiveTenantAccess()
  @Get('invoices')
  async listMyInvoices(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query() query: PaginationQueryDto,
  ) {
    return this.subscriptionsApplication.listMyInvoices(currentUser, query);
  }

  @AllowInactiveTenantAccess()
  @Get('pricing-table/session')
  async createPricingTableSession(@CurrentUser() currentUser: AuthenticatedUser) {
    return this.subscriptionsApplication.createPricingTableSession(currentUser);
  }

  @Post('setup-intent')
  async createCardSetupIntent(@CurrentUser() currentUser: AuthenticatedUser) {
    return this.subscriptionsApplication.createCardSetupIntent(currentUser);
  }

  @Post()
  async createPaidSubscription(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() body: CreatePaidSubscriptionDto,
  ) {
    return this.subscriptionsApplication.createPaidSubscription(currentUser, body);
  }

  @Public()
  @Post('webhook/stripe')
  async handleStripeWebhook(
    @Req() request: Request & { rawBody?: Buffer },
    @Headers('stripe-signature') signature?: string,
  ) {
    const rawBody =
      request.rawBody ?? (Buffer.isBuffer(request.body) ? request.body : undefined);

    if (!rawBody) {
      throw new Error('Stripe webhook raw body is missing.');
    }

    await this.subscriptionsApplication.handleStripeWebhook({
      rawBody,
      signature: signature ?? '',
    });

    return {
      received: true,
    };
  }
}
