import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { AppointmentEntity, AppointmentStatus } from './appointments.model';

@Component({
  selector: 'app-appointment-status-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogModule, ButtonModule, SelectModule],
  template: `
    <p-dialog
      [(visible)]="visible"
      [modal]="true"
      [draggable]="false"
      [resizable]="false"
      [dismissableMask]="false"
      [closable]="false"
      styleClass="w-[95vw] max-w-md"
      header="Alterar status"
    >
      <div class="space-y-5">
        <div class="space-y-1">
          <div class="text-lg font-semibold">Atualizar acompanhamento</div>
          <div class="text-sm opacity-70">
            @if (appointment) {
              {{ appointment.customer.name }} - {{ appointment.service.name }} com {{ appointment.professional.name }}
            }
          </div>
        </div>

        <div class="space-y-1">
          <label class="text-sm font-medium">Novo status</label>
          <p-select
            class="w-full"
            [options]="availableStatusOptions()"
            [(ngModel)]="selectedStatus"
            optionLabel="label"
            optionValue="value"
            appendTo="body"
            placeholder="Selecione um status"
          ></p-select>
        </div>

        <div class="flex items-center justify-end gap-2 border-t border-surface-200 pt-4 dark:border-surface-700">
          <button pButton type="button" label="Cancelar" class="p-button-text" (click)="handleCancel()"></button>
          <button pButton type="button" label="Salvar status" [disabled]="!selectedStatus" (click)="handleSubmit()"></button>
        </div>
      </div>
    </p-dialog>
  `,
})
export class AppointmentStatusDialogComponent {
  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();

  @Input() appointment: AppointmentEntity | null = null;
  @Input() selectedStatus: AppointmentStatus | null = null;
  @Output() selectedStatusChange = new EventEmitter<AppointmentStatus | null>();

  @Output() save = new EventEmitter<AppointmentStatus>();

  readonly statusOptions: { label: string; value: AppointmentStatus }[] = [
    { label: 'Pendente', value: 'PENDING' },
    { label: 'Confirmado', value: 'CONFIRMED' },
    { label: 'Concluído', value: 'COMPLETED' },
    { label: 'Cancelado', value: 'CANCELED' },
    { label: 'Não compareceu', value: 'NO_SHOW' },
  ];

  availableStatusOptions() {
    if (!this.appointment) {
      return [];
    }

    const map: Record<AppointmentStatus, AppointmentStatus[]> = {
      PENDING: ['CONFIRMED', 'CANCELED'],
      CONFIRMED: ['COMPLETED', 'CANCELED', 'NO_SHOW'],
      COMPLETED: [],
      CANCELED: [],
      NO_SHOW: [],
    };

    return this.statusOptions.filter((item) => map[this.appointment!.status].includes(item.value));
  }

  handleCancel(): void {
    this.selectedStatus = null;
    this.selectedStatusChange.emit(null);
    this.visible = false;
    this.visibleChange.emit(false);
  }

  handleSubmit(): void {
    if (!this.selectedStatus) {
      return;
    }

    this.save.emit(this.selectedStatus);
  }
}
