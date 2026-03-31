import { ApiClientService, ApiListPayload, ListResult } from '@/app/core/http/api-client.service';
import { toListResult } from '@/app/core/http/entity-mapper';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { InvoiceView, ListInvoicesParams, PricingTableSessionView, SubscriptionView } from './subscriptions.model';

@Injectable({ providedIn: 'root' })
export class SubscriptionsService {
  private readonly api = inject(ApiClientService);

  getCurrentSubscription(): Observable<SubscriptionView> {
    return this.api.get<SubscriptionView>('/subscriptions/me');
  }

  listInvoices(params: ListInvoicesParams = {}): Observable<ListResult<InvoiceView>> {
    return this.api
      .get<ApiListPayload<InvoiceView>>('/subscriptions/invoices', {
        params: {
          page: params.page ?? 1,
          pageSize: params.pageSize ?? 10,
        },
      })
      .pipe(map((response) => toListResult(response)));
  }

  createPricingTableSession(): Observable<PricingTableSessionView> {
    return this.api.get<PricingTableSessionView>('/subscriptions/pricing-table/session');
  }
}
