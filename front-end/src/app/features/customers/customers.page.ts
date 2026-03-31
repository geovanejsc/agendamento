import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ToastService } from '@/app/core/http/toast.service';
import { CustomerDialogComponent } from './customer-dialog.component';
import { CreateCustomerDto, CustomerEntity, UpdateCustomerDto } from './customers.model';
import { CustomersService } from './customers.service';

@Component({
  selector: 'app-customers-page',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, CustomerDialogComponent],
  template: `
    <section class="space-y-6">
      <div class="flex items-start justify-between gap-4">
        <div>
          <div class="text-2xl font-semibold">Clientes</div>
          <div class="mt-1 text-sm opacity-70">
            Cadastre sua carteira de clientes para agilizar o atendimento e preparar os agendamentos.
          </div>
        </div>

        <button pButton type="button" icon="pi pi-plus" label="Novo cliente" (click)="openCreate()"></button>
      </div>

      <p-table
        [value]="customers()"
        dataKey="id"
        [rowHover]="true"
        [stripedRows]="true"
        [paginator]="true"
        [rows]="pageSize()"
        [first]="first()"
        [totalRecords]="totalRecords()"
        [rowsPerPageOptions]="[5, 10, 20, 50]"
        (onPage)="onPage($event)">
        <ng-template pTemplate="header">
          <tr>
            <th>Cliente</th>
            <th>WhatsApp</th>
            <th>Observacao</th>
            <th>Cadastrado em</th>
            <th class="text-right">Acoes</th>
          </tr>
        </ng-template>

        <ng-template pTemplate="body" let-customer>
          <tr>
            <td class="font-semibold">{{ customer.name }}</td>
            <td>{{ formatPhone(customer.phone) }}</td>
            <td>{{ customer.notes || 'Sem observacoes' }}</td>
            <td>{{ customer.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
            <td class="text-right">
              <button pButton type="button" class="p-button-text p-button-sm" icon="pi pi-pencil" (click)="openEdit(customer)"></button>
            </td>
          </tr>
        </ng-template>

        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="5" class="p-6 text-center text-sm opacity-70">Nenhum cliente cadastrado para este tenant.</td>
          </tr>
        </ng-template>
      </p-table>

      <app-customer-dialog
        [(visible)]="dialogOpen"
        [mode]="dialogMode()"
        [customer]="editingCustomer()"
        (save)="onSave($event)">
      </app-customer-dialog>
    </section>
  `,
})
export class CustomersPageComponent {
  private readonly customersService = inject(CustomersService);
  private readonly toast = inject(ToastService);

  readonly customers = signal<CustomerEntity[]>([]);
  readonly totalRecords = signal(0);
  readonly page = signal(1);
  readonly pageSize = signal(10);
  readonly first = signal(0);
  readonly dialogOpen = signal(false);
  readonly dialogMode = signal<'create' | 'edit'>('create');
  readonly editingCustomer = signal<CustomerEntity | null>(null);

  constructor() {
    void this.loadCustomers();
  }

  openCreate(): void {
    this.dialogMode.set('create');
    this.editingCustomer.set(null);
    this.dialogOpen.set(true);
  }

  openEdit(customer: CustomerEntity): void {
    this.dialogMode.set('edit');
    this.editingCustomer.set(customer);
    this.dialogOpen.set(true);
  }

  onSave(payload: CreateCustomerDto | UpdateCustomerDto): void {
    void this.saveCustomer(payload);
  }

  onPage(event: { first?: number; rows?: number }): void {
    const rows = event.rows ?? this.pageSize();
    const first = event.first ?? 0;
    this.pageSize.set(rows);
    this.first.set(first);
    this.page.set(Math.floor(first / Math.max(rows, 1)) + 1);
    void this.loadCustomers();
  }

  formatPhone(phone: string): string {
    const digits = phone.replace(/\D/g, '');

    if (digits.length === 11) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    }

    if (digits.length === 10) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }

    return phone;
  }

  private async loadCustomers(): Promise<void> {
    const result = await firstValueFrom(
      this.customersService.list({
        page: this.page(),
        pageSize: this.pageSize(),
      }),
    );

    this.customers.set(result.items);
    this.totalRecords.set(result.meta.totalItems);
    this.page.set(result.meta.page);
    this.pageSize.set(result.meta.pageSize);
    this.first.set((result.meta.page - 1) * result.meta.pageSize);
  }

  private async saveCustomer(payload: CreateCustomerDto | UpdateCustomerDto): Promise<void> {
    const normalizedPayload = {
      ...payload,
      phone: payload.phone.replace(/\D/g, ''),
    };

    if (this.dialogMode() === 'create') {
      await firstValueFrom(this.customersService.create(normalizedPayload));
      this.toast.success('Cliente criado com sucesso.');
    } else {
      await firstValueFrom(this.customersService.update(normalizedPayload as UpdateCustomerDto));
      this.toast.success('Cliente atualizado com sucesso.');
    }

    this.dialogOpen.set(false);
    this.editingCustomer.set(null);
    await this.loadCustomers();
  }
}
