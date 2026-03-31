import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import {
  InvoiceView,
  PricingTableSessionView,
  SubscriptionView,
} from './subscriptions.model';
import { SubscriptionsService } from './subscriptions.service';

@Component({
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, TagModule, ButtonModule, DividerModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <section class="space-y-6">
      <div>
        <div class="text-2xl font-semibold">Assinatura</div>
        <div class="mt-1 text-sm opacity-70">Acompanhe o plano atual, faturas e faca upgrade quando quiser.</div>
      </div>

      @if (subscription()) {
        <div class="grid gap-4 lg:grid-cols-4">
          <p-card styleClass="rounded-2xl border-2 border-primary-100 shadow-sm dark:border-primary-900">
            <div class="text-sm opacity-60">Plano atual</div>
            <div class="mt-2 text-2xl font-semibold">{{ subscription()!.plan.name }}</div>
            <div class="text-sm opacity-70">{{ subscription()!.plan.code }}</div>
          </p-card>

          <p-card styleClass="rounded-2xl">
            <div class="text-sm opacity-60">Status</div>
            <div class="mt-2"><p-tag [value]="subscription()!.status" [severity]="statusSeverity()"></p-tag></div>
            <div class="mt-3 text-sm opacity-70">Acesso {{ subscription()!.accessGranted ? 'liberado' : 'bloqueado' }}</div>
          </p-card>

          <p-card styleClass="rounded-2xl">
            <div class="text-sm opacity-60">Trial</div>
            <div class="mt-2 text-lg font-semibold">{{ trialLabel() }}</div>
            <div class="text-sm opacity-70">{{ trialHint() }}</div>
          </p-card>

          <p-card styleClass="rounded-2xl">
            <div class="text-sm opacity-60">Ciclo atual</div>
            <div class="mt-2 text-lg font-semibold">{{ cycleLabel() }}</div>
            <div class="text-sm opacity-70">{{ cycleHint() }}</div>
          </p-card>
        </div>
      }

      <p-card styleClass="rounded-2xl">
        <div class="mb-4 flex items-center justify-between gap-4">
          <div>
            <div class="text-lg font-semibold">Faturas</div>
            <div class="text-sm opacity-70">Historico de cobrancas do tenant autenticado.</div>
          </div>
          <button pButton type="button" icon="pi pi-refresh" label="Atualizar" class="p-button-text" (click)="reload()"></button>
        </div>

        <p-table
          [value]="invoices()"
          dataKey="invoiceId"
          [rowHover]="true"
          [stripedRows]="true"
          [paginator]="true"
          [rows]="invoicePageSize()"
          [first]="invoiceFirst()"
          [totalRecords]="invoiceTotalRecords()"
          [rowsPerPageOptions]="[5, 10, 20, 50]"
          (onPage)="onInvoicePage($event)">
          <ng-template pTemplate="header">
            <tr>
              <th>Fatura</th>
              <th>Status</th>
              <th>Valor</th>
              <th>Criada em</th>
              <th>Pagamento</th>
              <th class="text-right">Links</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-invoice>
            <tr>
              <td>{{ invoice.invoiceNumber || invoice.invoiceId }}</td>
              <td><p-tag [value]="invoice.status || 'unknown'"></p-tag></td>
              <td>{{ formatCurrency(invoice.amountDueInCents, invoice.currency) }}</td>
              <td>{{ invoice.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
              <td>{{ invoice.paidAt ? (invoice.paidAt | date: 'dd/MM/yyyy HH:mm') : '-' }}</td>
              <td class="text-right">
                <div class="inline-flex gap-2">
                  @if (invoice.hostedInvoiceUrl) {
                    <a [href]="invoice.hostedInvoiceUrl" target="_blank" rel="noopener noreferrer">
                      <button pButton type="button" class="p-button-text p-button-sm" icon="pi pi-external-link"></button>
                    </a>
                  }
                  @if (invoice.invoicePdfUrl) {
                    <a [href]="invoice.invoicePdfUrl" target="_blank" rel="noopener noreferrer">
                      <button pButton type="button" class="p-button-text p-button-sm" icon="pi pi-file-pdf"></button>
                    </a>
                  }
                </div>
              </td>
            </tr>
          </ng-template>

          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="6" class="p-6 text-center text-sm opacity-70">Nenhuma fatura encontrada para este tenant.</td>
            </tr>
          </ng-template>
        </p-table>
      </p-card>

      <p-card styleClass="rounded-2xl">
        <div class="mb-4 flex items-center justify-between gap-4">
          <div>
            <div class="text-lg font-semibold">Upgrade de plano</div>
            <div class="text-sm opacity-70">Escolha outro plano diretamente com a Pricing Table do Stripe.</div>
          </div>
          @if (pricingSession()) {
            <div class="text-xs opacity-60">Sessao expira em {{ pricingSession()!.expiresAt | date: 'dd/MM/yyyy HH:mm' }}</div>
          }
        </div>

        @if (pricingError()) {
          <div class="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-700">
            {{ pricingError() }}
          </div>
        } @else if (pricingSession()) {
          <div class="rounded-2xl border border-surface-200 bg-white p-3 dark:border-surface-700 dark:bg-surface-900">
            <stripe-pricing-table
              [attr.pricing-table-id]="pricingSession()!.pricingTableId"
              [attr.publishable-key]="pricingSession()!.publishableKey"
              [attr.customer-session-client-secret]="pricingSession()!.customerSessionClientSecret">
            </stripe-pricing-table>
          </div>
        } @else {
          <div class="rounded-xl border border-surface-200 bg-surface-50 px-4 py-6 text-sm opacity-70 dark:border-surface-700 dark:bg-surface-900/50">
            Preparando a tabela de precos do Stripe...
          </div>
        }
      </p-card>
    </section>
  `,
})
export class SubscriptionsPage {
  private readonly subscriptionsService = inject(SubscriptionsService);

  readonly subscription = signal<SubscriptionView | null>(null);
  readonly invoices = signal<InvoiceView[]>([]);
  readonly invoiceTotalRecords = signal(0);
  readonly invoicePage = signal(1);
  readonly invoicePageSize = signal(10);
  readonly invoiceFirst = signal(0);
  readonly pricingSession = signal<PricingTableSessionView | null>(null);
  readonly pricingError = signal('');

  constructor() {
    void this.reload();
  }

  async reload() {
    const subscription = await firstValueFrom(this.subscriptionsService.getCurrentSubscription());
    this.subscription.set(subscription);

    await this.loadInvoices();

    try {
      const session = await firstValueFrom(this.subscriptionsService.createPricingTableSession());
      this.pricingSession.set(session);
      this.pricingError.set('');
    } catch {
      this.pricingSession.set(null);
      this.pricingError.set('Nao foi possivel carregar a tabela de precos do Stripe.');
    }
  }

  onInvoicePage(event: { first?: number; rows?: number }): void {
    const rows = event.rows ?? this.invoicePageSize();
    const first = event.first ?? 0;
    this.invoicePageSize.set(rows);
    this.invoiceFirst.set(first);
    this.invoicePage.set(Math.floor(first / Math.max(rows, 1)) + 1);
    void this.loadInvoices();
  }

  statusSeverity() {
    const status = this.subscription()?.status;
    if (status === 'ACTIVE') return 'success';
    if (status === 'TRIALING') return 'info';
    if (status === 'PAST_DUE') return 'danger';
    return 'warn';
  }

  trialLabel(): string {
    const subscription = this.subscription();
    if (!subscription?.trialEndsAt) {
      return 'Sem trial';
    }

    const diff = new Date(subscription.trialEndsAt).getTime() - Date.now();
    if (diff <= 0) {
      return 'Expirado';
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);

    if (days > 0) {
      return `${days} dia(s)`;
    }

    return `${hours} hora(s)`;
  }

  trialHint(): string {
    const subscription = this.subscription();
    if (!subscription?.trialEndsAt) {
      return 'O plano atual nao esta em trial.';
    }

    return `Termina em ${new Date(subscription.trialEndsAt).toLocaleString('pt-BR')}`;
  }

  cycleLabel(): string {
    const subscription = this.subscription();
    if (!subscription?.currentPeriodEndsAt) {
      return 'Sem ciclo';
    }

    return new Date(subscription.currentPeriodEndsAt).toLocaleDateString('pt-BR');
  }

  cycleHint(): string {
    const subscription = this.subscription();
    if (!subscription?.currentPeriodStartsAt || !subscription.currentPeriodEndsAt) {
      return 'Ainda sem periodo recorrente definido.';
    }

    return `${new Date(subscription.currentPeriodStartsAt).toLocaleDateString('pt-BR')} ate ${new Date(subscription.currentPeriodEndsAt).toLocaleDateString('pt-BR')}`;
  }

  formatCurrency(amountInCents: number, currency: string): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: (currency || 'BRL').toUpperCase(),
    }).format(amountInCents / 100);
  }

  private async loadInvoices(): Promise<void> {
    const result = await firstValueFrom(
      this.subscriptionsService.listInvoices({
        page: this.invoicePage(),
        pageSize: this.invoicePageSize(),
      }),
    );

    this.invoices.set(result.items);
    this.invoiceTotalRecords.set(result.meta.totalItems);
    this.invoicePage.set(result.meta.page);
    this.invoicePageSize.set(result.meta.pageSize);
    this.invoiceFirst.set((result.meta.page - 1) * result.meta.pageSize);
  }
}
