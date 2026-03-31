import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastService } from '@/app/core/http/toast.service';
import { ProfessionalDialogComponent } from './professional-dialog.component';
import {
  ActiveServiceOption,
  CreateProfessionalDto,
  ProfessionalEntity,
  UpdateProfessionalDto,
  WEEKDAY_OPTIONS,
} from './professionals.model';
import { ProfessionalsService } from './professionals.service';

@Component({
  selector: 'app-professionals-page',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, TagModule, ProfessionalDialogComponent],
  template: `
    <section class="space-y-6">
      <div class="flex items-start justify-between gap-4">
        <div>
          <div class="text-2xl font-semibold">Profissionais</div>
          <div class="mt-1 text-sm opacity-70">Cadastre quem atende no seu negócio e defina serviços e agenda de trabalho.</div>
        </div>

        <button pButton type="button" icon="pi pi-plus" label="Novo profissional" (click)="openCreate()"></button>
      </div>

      <p-table
        [value]="professionals()"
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
            <th>Nome</th>
            <th>Especialidades</th>
            <th>Dias</th>
            <th>Jornada</th>
            <th>Status</th>
            <th class="text-right">Ações</th>
          </tr>
        </ng-template>

        <ng-template pTemplate="body" let-professional>
          <tr>
            <td class="font-semibold">{{ professional.name }}</td>
            <td>{{ formatSpecialties(professional) }}</td>
            <td>{{ formatDays(professional.workDays) }}</td>
            <td>{{ professional.workStartTime }} - {{ professional.workEndTime }}</td>
            <td>
              <p-tag
                [value]="professional.status === 'ACTIVE' ? 'Ativo' : 'Inativo'"
                [severity]="professional.status === 'ACTIVE' ? 'success' : 'secondary'"
              ></p-tag>
            </td>
            <td class="text-right">
              <button pButton type="button" class="p-button-text p-button-sm" icon="pi pi-pencil" (click)="openEdit(professional)"></button>
            </td>
          </tr>
        </ng-template>

        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="6" class="p-6 text-center text-sm opacity-70">Nenhum profissional cadastrado para este tenant.</td>
          </tr>
        </ng-template>
      </p-table>

      <app-professional-dialog
        [(visible)]="dialogOpen"
        [mode]="dialogMode()"
        [professional]="editingProfessional()"
        [activeServices]="activeServices()"
        (save)="onSave($event)">
      </app-professional-dialog>
    </section>
  `,
})
export class ProfessionalsPageComponent {
  private readonly professionalsService = inject(ProfessionalsService);
  private readonly toast = inject(ToastService);

  readonly professionals = signal<ProfessionalEntity[]>([]);
  readonly activeServices = signal<ActiveServiceOption[]>([]);
  readonly totalRecords = signal(0);
  readonly page = signal(1);
  readonly pageSize = signal(10);
  readonly first = signal(0);
  readonly dialogOpen = signal(false);
  readonly dialogMode = signal<'create' | 'edit'>('create');
  readonly editingProfessional = signal<ProfessionalEntity | null>(null);

  constructor() {
    void this.loadPage();
  }

  openCreate(): void {
    this.dialogMode.set('create');
    this.editingProfessional.set(null);
    this.dialogOpen.set(true);
  }

  openEdit(professional: ProfessionalEntity): void {
    this.dialogMode.set('edit');
    this.editingProfessional.set(professional);
    this.dialogOpen.set(true);
  }

  onSave(payload: CreateProfessionalDto | UpdateProfessionalDto): void {
    void this.saveProfessional(payload);
  }

  onPage(event: { first?: number; rows?: number }): void {
    const rows = event.rows ?? this.pageSize();
    const first = event.first ?? 0;
    this.pageSize.set(rows);
    this.first.set(first);
    this.page.set(Math.floor(first / Math.max(rows, 1)) + 1);
    void this.loadProfessionals();
  }

  formatSpecialties(professional: ProfessionalEntity): string {
    return professional.specialties.map((item) => item.serviceName).join(', ');
  }

  formatDays(days: ProfessionalEntity['workDays']): string {
    const labels = WEEKDAY_OPTIONS.filter((item) => days.includes(item.value)).map((item) => item.label);
    return labels.join(', ');
  }

  private async loadPage(): Promise<void> {
    await Promise.all([this.loadProfessionals(), this.loadActiveServices()]);
  }

  private async loadProfessionals(): Promise<void> {
    const result = await firstValueFrom(
      this.professionalsService.list({
        page: this.page(),
        pageSize: this.pageSize(),
      }),
    );

    this.professionals.set(result.items);
    this.totalRecords.set(result.meta.totalItems);
    this.page.set(result.meta.page);
    this.pageSize.set(result.meta.pageSize);
    this.first.set((result.meta.page - 1) * result.meta.pageSize);
  }

  private async loadActiveServices(): Promise<void> {
    const services = await firstValueFrom(this.professionalsService.listActiveServices());
    this.activeServices.set(services);
  }

  private async saveProfessional(
    payload: CreateProfessionalDto | UpdateProfessionalDto,
  ): Promise<void> {
    if (this.dialogMode() === 'create') {
      await firstValueFrom(this.professionalsService.create(payload as CreateProfessionalDto));
      this.toast.success('Profissional criado com sucesso.');
    } else {
      await firstValueFrom(this.professionalsService.update(payload as UpdateProfessionalDto));
      this.toast.success('Profissional atualizado com sucesso.');
    }

    this.dialogOpen.set(false);
    this.editingProfessional.set(null);
    await this.loadProfessionals();
  }
}
