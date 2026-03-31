import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ToastService } from '@/app/core/http/toast.service';
import { AppointmentDialogComponent } from './appointment-dialog.component';
import { AppointmentStatusDialogComponent } from './appointment-status-dialog.component';
import { AppointmentEntity, AppointmentStatus } from './appointments.model';
import { AppointmentsService } from './appointments.service';

@Component({
  selector: 'app-appointments-page',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    TableModule,
    TagModule,
    TooltipModule,
    AppointmentDialogComponent,
    AppointmentStatusDialogComponent,
  ],
  template: `
    <section class="space-y-6">
      <div class="flex items-start justify-between gap-4">
        <div>
          <div class="text-2xl font-semibold">Agendamentos</div>
          <div class="mt-1 text-sm opacity-70">
            Acompanhe a agenda do dia a dia e atualize o status de cada atendimento conforme o fluxo do cliente.
          </div>
        </div>

        <button pButton type="button" icon="pi pi-plus" label="Novo agendamento" (click)="openCreate()"></button>
      </div>

      <p-table
        [value]="appointments()"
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
            <th>Serviço</th>
            <th>Profissional</th>
            <th>Quando</th>
            <th>Status</th>
            <th class="text-right">Ações</th>
          </tr>
        </ng-template>

        <ng-template pTemplate="body" let-item>
          <tr>
            <td>{{ item.customer.name }}</td>
            <td>{{ item.service.name }}</td>
            <td>{{ item.professional.name }}</td>
            <td>{{ formatDate(item.appointmentDate) }} {{ item.startTime }} - {{ item.endTime }}</td>
            <td>
              <p-tag [value]="statusLabel(item.status)" [severity]="statusSeverity(item.status)"></p-tag>
            </td>
            <td class="text-right">
              <button
                pButton
                type="button"
                class="p-button-text p-button-sm"
                icon="pi pi-pencil"
                [rounded]="true"
                [text]="true"
                pTooltip="Editar agendamento"
                tooltipPosition="top"
                [disabled]="!canEdit(item)"
                (click)="openEdit(item)"
              ></button>
              <button
                pButton
                type="button"
                class="p-button-text p-button-sm"
                icon="pi pi-sync"
                [rounded]="true"
                [text]="true"
                pTooltip="Alterar status"
                tooltipPosition="top"
                [disabled]="!canChangeStatus(item)"
                (click)="openStatusDialog(item)"
              ></button>
            </td>
          </tr>
        </ng-template>

        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="6" class="p-6 text-center text-sm opacity-70">Nenhum agendamento cadastrado para este tenant.</td>
          </tr>
        </ng-template>
      </p-table>

      <app-appointment-dialog
        [(visible)]="createDialogOpen"
        [mode]="dialogMode()"
        [appointment]="editingAppointment()"
        (created)="onCreated()">
      </app-appointment-dialog>

      <app-appointment-status-dialog
        [(visible)]="statusDialogOpen"
        [appointment]="editingAppointment()"
        [(selectedStatus)]="editingStatus"
        (save)="updateStatus($event)">
      </app-appointment-status-dialog>
    </section>
  `,
})
export class AppointmentsPageComponent {
  private readonly appointmentsService = inject(AppointmentsService);
  private readonly toast = inject(ToastService);

  readonly appointments = signal<AppointmentEntity[]>([]);
  readonly totalRecords = signal(0);
  readonly page = signal(1);
  readonly pageSize = signal(10);
  readonly first = signal(0);
  readonly createDialogOpen = signal(false);
  readonly dialogMode = signal<'create' | 'edit'>('create');
  readonly statusDialogOpen = signal(false);
  readonly editingAppointment = signal<AppointmentEntity | null>(null);
  readonly editingStatus = signal<AppointmentStatus | null>(null);

  constructor() {
    void this.loadAppointments();
  }

  openCreate(): void {
    this.dialogMode.set('create');
    this.editingAppointment.set(null);
    this.createDialogOpen.set(true);
  }

  openEdit(appointment: AppointmentEntity): void {
    this.dialogMode.set('edit');
    this.editingAppointment.set(appointment);
    this.createDialogOpen.set(true);
  }

  onCreated(): void {
    this.createDialogOpen.set(false);
    this.dialogMode.set('create');
    this.editingAppointment.set(null);
    void this.loadAppointments();
  }

  canChangeStatus(appointment: AppointmentEntity): boolean {
    return this.availableNextStatuses(appointment.status).length > 0;
  }

  canEdit(appointment: AppointmentEntity): boolean {
    return appointment.status === 'PENDING' || appointment.status === 'CONFIRMED';
  }

  openStatusDialog(appointment: AppointmentEntity): void {
    this.editingAppointment.set(appointment);
    this.editingStatus.set(null);
    this.statusDialogOpen.set(true);
  }

  async updateStatus(status: AppointmentStatus): Promise<void> {
    const appointment = this.editingAppointment();
    if (!appointment) {
      return;
    }

    await firstValueFrom(
      this.appointmentsService.updateStatus({
        id: appointment.id,
        status,
      }),
    );

    this.toast.success('Status do agendamento atualizado com sucesso.');
    this.statusDialogOpen.set(false);
    this.editingAppointment.set(null);
    this.editingStatus.set(null);
    await this.loadAppointments();
  }

  onPage(event: { first?: number; rows?: number }): void {
    const rows = event.rows ?? this.pageSize();
    const first = event.first ?? 0;
    this.pageSize.set(rows);
    this.first.set(first);
    this.page.set(Math.floor(first / Math.max(rows, 1)) + 1);
    void this.loadAppointments();
  }

  formatDate(value: string): string {
    const [year, month, day] = value.split('-');
    return `${day}/${month}/${year}`;
  }

  statusLabel(status: AppointmentStatus): string {
    if (status === 'PENDING') return 'Pendente';
    if (status === 'CONFIRMED') return 'Confirmado';
    if (status === 'COMPLETED') return 'Concluído';
    if (status === 'CANCELED') return 'Cancelado';
    return 'Não compareceu';
  }

  statusSeverity(status: AppointmentStatus): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    if (status === 'PENDING') return 'warn';
    if (status === 'CONFIRMED') return 'info';
    if (status === 'COMPLETED') return 'success';
    if (status === 'CANCELED') return 'secondary';
    return 'danger';
  }

  private availableNextStatuses(status: AppointmentStatus): AppointmentStatus[] {
    if (status === 'PENDING') return ['CONFIRMED', 'CANCELED'];
    if (status === 'CONFIRMED') return ['COMPLETED', 'CANCELED', 'NO_SHOW'];
    return [];
  }

  private async loadAppointments(): Promise<void> {
    const result = await firstValueFrom(
      this.appointmentsService.list({
        page: this.page(),
        pageSize: this.pageSize(),
      }),
    );

    this.appointments.set(result.items);
    this.totalRecords.set(result.meta.totalItems);
    this.page.set(result.meta.page);
    this.pageSize.set(result.meta.pageSize);
    this.first.set((result.meta.page - 1) * result.meta.pageSize);
  }
}
