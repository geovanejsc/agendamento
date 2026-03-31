import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastService } from '@/app/core/http/toast.service';
import { ServiceDialogComponent } from './service-dialog.component';
import { CreateServiceDto, ServiceEntity, UpdateServiceDto } from './services.model';
import { ServicesService } from './services.service';

@Component({
  selector: 'app-services-page',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, TagModule, ServiceDialogComponent],
  template: `
    <section class="space-y-6">
      <div class="flex items-start justify-between gap-4">
        <div>
          <div class="text-2xl font-semibold">Serviços</div>
          <div class="mt-1 text-sm opacity-70">Cadastre e mantenha os serviços oferecidos pelo seu negócio.</div>
        </div>

        <button pButton type="button" icon="pi pi-plus" label="Novo serviço" (click)="openCreate()"></button>
      </div>

      <p-table
        [value]="services()"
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
            <th>Serviço</th>
            <th>Duração</th>
            <th>Preço</th>
            <th>Status</th>
            <th>Cadastrado em</th>
            <th class="text-right">Ações</th>
          </tr>
        </ng-template>

        <ng-template pTemplate="body" let-service>
          <tr>
            <td class="font-semibold">{{ service.name }}</td>
            <td>{{ service.durationInMinutes }} min</td>
            <td>{{ formatCurrency(service.priceInCents) }}</td>
            <td>
              <p-tag
                [value]="service.status === 'ACTIVE' ? 'Ativo' : 'Inativo'"
                [severity]="service.status === 'ACTIVE' ? 'success' : 'secondary'"
              ></p-tag>
            </td>
            <td>{{ service.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
            <td class="text-right">
              <button pButton type="button" class="p-button-text p-button-sm" icon="pi pi-pencil" (click)="openEdit(service)"></button>
            </td>
          </tr>
        </ng-template>

        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="6" class="p-6 text-center text-sm opacity-70">Nenhum serviço cadastrado para este tenant.</td>
          </tr>
        </ng-template>
      </p-table>

      <app-service-dialog
        [(visible)]="dialogOpen"
        [mode]="dialogMode()"
        [service]="editingService()"
        (save)="onSave($event)">
      </app-service-dialog>
    </section>
  `,
})
export class ServicesPageComponent {
  private readonly servicesService = inject(ServicesService);
  private readonly toast = inject(ToastService);

  readonly services = signal<ServiceEntity[]>([]);
  readonly totalRecords = signal(0);
  readonly page = signal(1);
  readonly pageSize = signal(10);
  readonly first = signal(0);
  readonly dialogOpen = signal(false);
  readonly dialogMode = signal<'create' | 'edit'>('create');
  readonly editingService = signal<ServiceEntity | null>(null);

  constructor() {
    void this.loadServices();
  }

  openCreate(): void {
    this.dialogMode.set('create');
    this.editingService.set(null);
    this.dialogOpen.set(true);
  }

  openEdit(service: ServiceEntity): void {
    this.dialogMode.set('edit');
    this.editingService.set(service);
    this.dialogOpen.set(true);
  }

  onSave(payload: CreateServiceDto | UpdateServiceDto): void {
    void this.saveService(payload);
  }

  onPage(event: { first?: number; rows?: number }): void {
    const rows = event.rows ?? this.pageSize();
    const first = event.first ?? 0;
    this.pageSize.set(rows);
    this.first.set(first);
    this.page.set(Math.floor(first / Math.max(rows, 1)) + 1);
    void this.loadServices();
  }

  formatCurrency(amountInCents: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(amountInCents / 100);
  }

  private async loadServices(): Promise<void> {
    const result = await firstValueFrom(
      this.servicesService.list({
        page: this.page(),
        pageSize: this.pageSize(),
      }),
    );

    this.services.set(result.items);
    this.totalRecords.set(result.meta.totalItems);
    this.page.set(result.meta.page);
    this.pageSize.set(result.meta.pageSize);
    this.first.set((result.meta.page - 1) * result.meta.pageSize);
  }

  private async saveService(payload: CreateServiceDto | UpdateServiceDto): Promise<void> {
    if (this.dialogMode() === 'create') {
      await firstValueFrom(this.servicesService.create(this.toCreateApiPayload(payload as CreateServiceDto)));
      this.toast.success('Serviço criado com sucesso.');
    } else {
      await firstValueFrom(this.servicesService.update(this.toUpdateApiPayload(payload as UpdateServiceDto)));
      this.toast.success('Serviço atualizado com sucesso.');
    }

    this.dialogOpen.set(false);
    this.editingService.set(null);
    await this.loadServices();
  }

  private toCreateApiPayload(payload: CreateServiceDto): CreateServiceDto {
    return {
      ...payload,
      priceInCents: Math.round(payload.priceInCents * 100),
    };
  }

  private toUpdateApiPayload(payload: UpdateServiceDto): UpdateServiceDto {
    return {
      ...payload,
      priceInCents: Math.round(payload.priceInCents * 100),
    };
  }
}
