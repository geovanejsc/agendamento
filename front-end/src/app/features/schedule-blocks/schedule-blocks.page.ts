import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ToastService } from '@/app/core/http/toast.service';
import { ScheduleBlockDialogComponent } from './schedule-block-dialog.component';
import {
  ActiveProfessionalOption,
  CreateScheduleBlockDto,
  SCHEDULE_BLOCK_TYPE_OPTIONS,
  SCHEDULE_BLOCK_WEEKDAY_OPTIONS,
  ScheduleBlockEntity,
  UpdateScheduleBlockDto,
} from './schedule-blocks.model';
import { ScheduleBlocksService } from './schedule-blocks.service';

@Component({
  selector: 'app-schedule-blocks-page',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    TableModule,
    TagModule,
    TooltipModule,
    ScheduleBlockDialogComponent,
  ],
  template: `
    <section class="space-y-6">
      <div class="flex items-start justify-between gap-4">
        <div>
          <div class="text-2xl font-semibold">Bloqueios de Agenda</div>
          <div class="mt-1 text-sm opacity-70">
            Cadastre férias, almoço, treinamentos e outros períodos que devem sobrescrever a disponibilidade dos profissionais.
          </div>
        </div>

        <button pButton type="button" icon="pi pi-plus" label="Novo Bloqueio" (click)="openCreate()"></button>
      </div>

      <p-table
        [value]="blocks()"
        dataKey="id"
        [rowHover]="true"
        [stripedRows]="true"
        [paginator]="true"
        [rows]="pageSize()"
        [first]="first()"
        [totalRecords]="totalRecords()"
        [rowsPerPageOptions]="[5, 10, 20, 50]"
        (onPage)="onPage($event)"
      >
        <ng-template pTemplate="header">
          <tr>
            <th>Tipo</th>
            <th>Profissionais</th>
            <th>Período</th>
            <th>Motivo</th>
            <th>Cadastrado em</th>
            <th class="text-right">Ações</th>
          </tr>
        </ng-template>

        <ng-template pTemplate="body" let-block>
          <tr>
            <td>
              <p-tag [value]="typeLabel(block.blockType)" [severity]="tagSeverity(block.blockType)"></p-tag>
            </td>
            <td class="font-medium">
              {{ block.appliesToAllProfessionals ? 'Todos os profissionais' : professionalSummary(block) }}
            </td>
            <td>{{ periodSummary(block) }}</td>
            <td>{{ block.reason || 'Sem observação' }}</td>
            <td>{{ block.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
            <td class="text-right">
              <button
                pButton
                type="button"
                class="p-button-text p-button-sm"
                icon="pi pi-pencil"
                [rounded]="true"
                [text]="true"
                pTooltip="Editar bloqueio"
                tooltipPosition="top"
                (click)="openEdit(block)"
              ></button>
              <button
                pButton
                type="button"
                class="p-button-text p-button-sm"
                icon="pi pi-trash"
                [rounded]="true"
                [text]="true"
                severity="danger"
                pTooltip="Excluir bloqueio"
                tooltipPosition="top"
                (click)="remove(block)"
              ></button>
            </td>
          </tr>
        </ng-template>

        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="6" class="p-6 text-center text-sm opacity-70">
              Nenhum bloqueio de agenda cadastrado para este tenant.
            </td>
          </tr>
        </ng-template>
      </p-table>

      <app-schedule-block-dialog
        [(visible)]="dialogOpen"
        [mode]="dialogMode()"
        [block]="editingBlock()"
        [professionals]="professionals()"
        (save)="onSave($event)"
      ></app-schedule-block-dialog>
    </section>
  `,
})
export class ScheduleBlocksPageComponent {
  private readonly scheduleBlocksService = inject(ScheduleBlocksService);
  private readonly toast = inject(ToastService);

  readonly blocks = signal<ScheduleBlockEntity[]>([]);
  readonly totalRecords = signal(0);
  readonly page = signal(1);
  readonly pageSize = signal(10);
  readonly first = signal(0);
  readonly professionals = signal<ActiveProfessionalOption[]>([]);
  readonly dialogOpen = signal(false);
  readonly dialogMode = signal<'create' | 'edit'>('create');
  readonly editingBlock = signal<ScheduleBlockEntity | null>(null);

  constructor() {
    void this.loadPage();
  }

  openCreate(): void {
    this.dialogMode.set('create');
    this.editingBlock.set(null);
    this.dialogOpen.set(true);
  }

  openEdit(block: ScheduleBlockEntity): void {
    this.dialogMode.set('edit');
    this.editingBlock.set(block);
    this.dialogOpen.set(true);
  }

  onSave(payload: CreateScheduleBlockDto | UpdateScheduleBlockDto): void {
    void this.saveBlock(payload);
  }

  onPage(event: { first?: number; rows?: number }): void {
    const rows = event.rows ?? this.pageSize();
    const first = event.first ?? 0;
    this.pageSize.set(rows);
    this.first.set(first);
    this.page.set(Math.floor(first / Math.max(rows, 1)) + 1);
    void this.loadBlocks();
  }

  async remove(block: ScheduleBlockEntity): Promise<void> {
    await firstValueFrom(this.scheduleBlocksService.delete(block.id));
    this.toast.success('Bloqueio removido com sucesso.');
    await this.loadBlocks();
  }

  typeLabel(type: ScheduleBlockEntity['blockType']): string {
    return SCHEDULE_BLOCK_TYPE_OPTIONS.find((item) => item.value === type)?.label ?? type;
  }

  tagSeverity(type: ScheduleBlockEntity['blockType']): 'info' | 'warn' | 'contrast' | 'success' {
    if (type === 'VACATION') return 'info';
    if (type === 'DAY_OFF') return 'contrast';
    if (type === 'TRAINING') return 'contrast';
    if (type === 'LUNCH') return 'warn';
    return 'success';
  }

  professionalSummary(block: ScheduleBlockEntity): string {
    if (block.professionals.length <= 2) {
      return block.professionals.map((item) => item.name).join(', ');
    }

    return `${block.professionals[0]?.name}, ${block.professionals[1]?.name} e mais ${
      block.professionals.length - 2
    }`;
  }

  periodSummary(block: ScheduleBlockEntity): string {
    if (block.isRecurringWeekly) {
      const days = SCHEDULE_BLOCK_WEEKDAY_OPTIONS.filter((item) =>
        block.recurrenceDays.includes(item.value),
      )
        .map((item) => item.label.slice(0, 3))
        .join(', ');

      if (block.startTime && block.endTime) {
        return `Recorrente: ${days} · ${block.startTime}-${block.endTime}`;
      }

      return `Recorrente: ${days} · Dia todo`;
    }

    const dateRange =
      block.endDate && block.endDate !== block.startDate
        ? `${block.startDate} até ${block.endDate}`
        : block.startDate;

    if (block.startTime && block.endTime) {
      return `${dateRange} · ${block.startTime}-${block.endTime}`;
    }

    return `${dateRange} · Dia todo`;
  }

  private async loadPage(): Promise<void> {
    await Promise.all([this.loadBlocks(), this.loadProfessionals()]);
  }

  private async loadBlocks(): Promise<void> {
    const result = await firstValueFrom(
      this.scheduleBlocksService.list({
        page: this.page(),
        pageSize: this.pageSize(),
      }),
    );

    this.blocks.set(result.items);
    this.totalRecords.set(result.meta.totalItems);
    this.page.set(result.meta.page);
    this.pageSize.set(result.meta.pageSize);
    this.first.set((result.meta.page - 1) * result.meta.pageSize);
  }

  private async loadProfessionals(): Promise<void> {
    const professionals = await firstValueFrom(this.scheduleBlocksService.listProfessionals());
    this.professionals.set(professionals);
  }

  private async saveBlock(payload: CreateScheduleBlockDto | UpdateScheduleBlockDto): Promise<void> {
    if (this.dialogMode() === 'create') {
      await firstValueFrom(this.scheduleBlocksService.create(payload as CreateScheduleBlockDto));
      this.toast.success('Bloqueio criado com sucesso.');
    } else {
      await firstValueFrom(this.scheduleBlocksService.update(payload as UpdateScheduleBlockDto));
      this.toast.success('Bloqueio atualizado com sucesso.');
    }

    this.dialogOpen.set(false);
    this.editingBlock.set(null);
    await this.loadBlocks();
  }
}
