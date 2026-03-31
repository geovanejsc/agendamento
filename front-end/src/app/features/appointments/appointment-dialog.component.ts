import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToastService } from '@/app/core/http/toast.service';
import {
  AppointmentAvailabilitySlot,
  AppointmentCustomerOption,
  AppointmentEntity,
  AppointmentProfessionalOption,
  AppointmentServiceOption,
  CreateAppointmentDto,
  UpdateAppointmentDto,
} from './appointments.model';
import { AppointmentsService } from './appointments.service';

@Component({
  selector: 'app-appointment-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DialogModule,
    InputTextModule,
    ButtonModule,
    SelectModule,
  ],
  template: `
    <p-dialog
      [(visible)]="visible"
      [modal]="true"
      [draggable]="false"
      [resizable]="false"
      [dismissableMask]="false"
      [closable]="false"
      styleClass="w-[95vw] max-w-4xl"
      [header]="mode === 'create' ? 'Novo agendamento' : 'Editar agendamento'"
    >
      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-5">
        <div class="space-y-1">
          <div class="text-lg font-semibold">{{ mode === 'create' ? 'Novo agendamento' : 'Editar agendamento' }}</div>
          <div class="text-sm opacity-70">
            Selecione cliente, serviço, profissional e um horário realmente disponível antes de confirmar.
          </div>
        </div>

        <div class="grid gap-4 md:grid-cols-2">
          <div class="space-y-1">
            <label class="text-sm font-medium">Cliente</label>
            <p-select
              class="w-full"
              formControlName="customerId"
              [options]="customerOptions()"
              optionLabel="name"
              optionValue="id"
              [filter]="true"
              filterBy="name,phone"
              placeholder="Selecione um cliente"
            >
              <ng-template #selectedItem let-item>
                @if (item) {
                  <div>{{ item.name }} - {{ formatPhone(item.phone) }}</div>
                }
              </ng-template>
              <ng-template #item let-item>
                <div class="flex flex-col">
                  <span>{{ item.name }}</span>
                  <small class="opacity-70">{{ formatPhone(item.phone) }}</small>
                </div>
              </ng-template>
            </p-select>
          </div>

          <div class="space-y-1">
            <label class="text-sm font-medium">Serviço</label>
            <p-select
              class="w-full"
              formControlName="serviceId"
              [options]="serviceOptions()"
              optionLabel="name"
              optionValue="id"
              [filter]="true"
              filterBy="name"
              placeholder="Selecione um serviço"
              (onChange)="onServiceChange()"
            ></p-select>
          </div>

          <div class="space-y-1">
            <label class="text-sm font-medium">Profissional</label>
            <p-select
              class="w-full"
              formControlName="professionalId"
              [options]="professionalOptions()"
              optionLabel="name"
              optionValue="id"
              [filter]="true"
              filterBy="name"
              placeholder="Selecione um profissional"
              (onChange)="onAvailabilityDependenciesChange()"
            ></p-select>
          </div>

          <div class="space-y-1">
            <label class="text-sm font-medium">Data</label>
            <input
              pInputText
              class="w-full"
              type="date"
              formControlName="appointmentDate"
              (change)="onAvailabilityDependenciesChange()"
            />
          </div>
        </div>

        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <label class="text-sm font-medium">Horários disponíveis</label>
            @if (availabilityLoading()) {
              <span class="text-xs opacity-70">Carregando...</span>
            }
          </div>

          <div class="flex flex-wrap gap-2">
            @for (slot of availabilitySlots(); track slot.startTime) {
              <button
                pButton
                type="button"
                class="p-button-outlined p-button-sm"
                [severity]="selectedSlot()?.startTime === slot.startTime ? 'contrast' : 'secondary'"
                [label]="slot.label"
                (click)="selectSlot(slot)"
              ></button>
            }

            @if (!availabilityLoading() && availabilitySlots().length === 0) {
              <div class="rounded-2xl border border-dashed border-surface-300 px-4 py-3 text-sm opacity-70 dark:border-surface-600">
                Nenhum horário disponível para a combinação selecionada.
              </div>
            }
          </div>
        </div>

        <div class="rounded-2xl bg-surface-50 p-4 text-sm dark:bg-surface-800/70">
          <div class="font-medium">Resumo</div>
          <div class="mt-2 opacity-80">{{ summaryText() }}</div>
        </div>

        <div class="flex items-center justify-end gap-2 border-t border-surface-200 pt-4 dark:border-surface-700">
          <button pButton type="button" label="Cancelar" class="p-button-text" (click)="handleCancel()"></button>
          <button pButton type="submit" [label]="mode === 'create' ? 'Criar agendamento' : 'Salvar alterações'" [disabled]="!canSubmit()"></button>
        </div>
      </form>
    </p-dialog>
  `,
})
export class AppointmentDialogComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);
  private readonly appointmentsService = inject(AppointmentsService);
  private readonly toast = inject(ToastService);

  @Input() visible = false;
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() appointment: AppointmentEntity | null = null;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() created = new EventEmitter<void>();

  readonly form = this.fb.group({
    customerId: this.fb.nonNullable.control('', [Validators.required]),
    serviceId: this.fb.nonNullable.control('', [Validators.required]),
    professionalId: this.fb.nonNullable.control('', [Validators.required]),
    appointmentDate: this.fb.nonNullable.control(this.defaultDate(), [Validators.required]),
  });

  readonly customerOptions = signal<AppointmentCustomerOption[]>([]);
  readonly serviceOptions = signal<AppointmentServiceOption[]>([]);
  readonly professionalOptions = signal<AppointmentProfessionalOption[]>([]);
  readonly availabilitySlots = signal<AppointmentAvailabilitySlot[]>([]);
  readonly selectedSlot = signal<AppointmentAvailabilitySlot | null>(null);
  readonly availabilityLoading = signal(false);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible']?.currentValue === true) {
      void this.loadInitialData();
    }
  }

  canLoadAvailability(): boolean {
    return !!(
      this.form.controls.serviceId.value &&
      this.form.controls.professionalId.value &&
      this.form.controls.appointmentDate.value
    );
  }

  canSubmit(): boolean {
    return this.form.valid && !!this.selectedSlot();
  }

  summaryText(): string {
    const customer = this.customerOptions().find((item) => item.id === this.form.controls.customerId.value);
    const service = this.serviceOptions().find((item) => item.id === this.form.controls.serviceId.value);
    const professional = this.professionalOptions().find(
      (item) => item.id === this.form.controls.professionalId.value,
    );
    const slot = this.selectedSlot();

    if (!customer || !service || !professional || !slot) {
      return 'Selecione cliente, serviço, profissional, data e horário para montar o resumo do atendimento.';
    }

    return `${customer.name} fará ${service.name} com ${professional.name} em ${this.formatDate(this.form.controls.appointmentDate.value)} às ${slot.startTime}.`;
  }

  async onServiceChange(): Promise<void> {
    const serviceId = this.form.controls.serviceId.value;
    this.form.controls.professionalId.setValue('');
    this.professionalOptions.set([]);
    this.availabilitySlots.set([]);
    this.selectedSlot.set(null);

    if (!serviceId) {
      return;
    }

    const professionals = await firstValueFrom(
      this.appointmentsService.listProfessionalsByService(serviceId),
    );
    this.professionalOptions.set(professionals);
    void this.loadAvailability();
  }

  onAvailabilityDependenciesChange(): void {
    this.availabilitySlots.set([]);
    this.selectedSlot.set(null);
    void this.loadAvailability();
  }

  async loadAvailability(): Promise<void> {
    if (!this.canLoadAvailability()) {
      this.availabilitySlots.set([]);
      this.selectedSlot.set(null);
      return;
    }

    this.availabilityLoading.set(true);
    this.selectedSlot.set(null);

    try {
      const slots = await firstValueFrom(
        this.appointmentsService.listAvailability(
          this.form.controls.serviceId.value,
          this.form.controls.professionalId.value,
          this.form.controls.appointmentDate.value,
        ),
      );
      this.availabilitySlots.set(slots);
    } finally {
      this.availabilityLoading.set(false);
    }
  }

  selectSlot(slot: AppointmentAvailabilitySlot): void {
    this.selectedSlot.set(slot);
  }

  async submit(): Promise<void> {
    if (!this.canSubmit()) {
      this.form.markAllAsTouched();
      return;
    }

    const slot = this.selectedSlot();
    if (!slot) {
      return;
    }

    const payload: CreateAppointmentDto = {
      customerId: this.form.controls.customerId.value,
      serviceId: this.form.controls.serviceId.value,
      professionalId: this.form.controls.professionalId.value,
      appointmentDate: this.form.controls.appointmentDate.value,
      startTime: slot.startTime,
    };

    if (this.mode === 'create') {
      await firstValueFrom(this.appointmentsService.create(payload));
      this.toast.success('Agendamento criado com sucesso.');
    } else {
      await firstValueFrom(
        this.appointmentsService.update({
          id: this.appointment!.id,
          ...payload,
        } as UpdateAppointmentDto),
      );
      this.toast.success('Agendamento atualizado com sucesso.');
    }

    this.resetForm();
    this.visible = false;
    this.visibleChange.emit(false);
    this.created.emit();
  }

  handleCancel(): void {
    this.resetForm();
    this.visible = false;
    this.visibleChange.emit(false);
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

  formatDate(value: string): string {
    const [year, month, day] = value.split('-');
    return `${day}/${month}/${year}`;
  }

  private async loadInitialData(): Promise<void> {
    await Promise.all([this.loadCustomers(), this.loadServices()]);

    if (this.mode === 'edit' && this.appointment) {
      this.form.reset({
        customerId: this.appointment.customer.id,
        serviceId: this.appointment.service.id,
        professionalId: this.appointment.professional.id,
        appointmentDate: this.appointment.appointmentDate,
      });

      const professionals = await firstValueFrom(
        this.appointmentsService.listProfessionalsByService(this.appointment.service.id),
      );
      this.professionalOptions.set(professionals);
      await this.loadAvailability();

      const matchingSlot = this.availabilitySlots().find(
        (slot) => slot.startTime === this.appointment!.startTime,
      );
      this.selectedSlot.set(
        matchingSlot ?? {
          startTime: this.appointment.startTime,
          endTime: this.appointment.endTime,
          label: `${this.appointment.startTime} - ${this.appointment.endTime}`,
        },
      );
      return;
    }

    this.professionalOptions.set([]);
    this.availabilitySlots.set([]);
    this.selectedSlot.set(null);
    this.form.reset({
      customerId: '',
      serviceId: '',
      professionalId: '',
      appointmentDate: this.defaultDate(),
    });
  }

  private async loadCustomers(): Promise<void> {
    const customers = await firstValueFrom(this.appointmentsService.searchCustomers(''));
    this.customerOptions.set(customers);
  }

  private async loadServices(): Promise<void> {
    const services = await firstValueFrom(this.appointmentsService.listActiveServices());
    this.serviceOptions.set(services);
  }

  private defaultDate(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate(),
    ).padStart(2, '0')}`;
  }

  private resetForm(): void {
    this.form.reset({
      customerId: '',
      serviceId: '',
      professionalId: '',
      appointmentDate: this.defaultDate(),
    });
    this.professionalOptions.set([]);
    this.availabilitySlots.set([]);
    this.selectedSlot.set(null);
  }
}
