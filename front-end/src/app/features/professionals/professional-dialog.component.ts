import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { SelectModule } from 'primeng/select';

import {
  ActiveServiceOption,
  CreateProfessionalDto,
  ProfessionalEntity,
  ProfessionalStatus,
  UpdateProfessionalDto,
  WEEKDAY_OPTIONS,
  Weekday,
} from './professionals.model';

type Mode = 'create' | 'edit';

@Component({
  selector: 'app-professional-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    CheckboxModule,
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
      styleClass="w-[95vw] max-w-3xl"
      [header]="mode === 'create' ? 'Novo profissional' : 'Editar profissional'"
    >
      <form [formGroup]="form" (ngSubmit)="handleSubmit()" class="space-y-5">
        <div class="space-y-1">
          <div class="text-lg font-semibold text-surface-900 dark:text-surface-0">
            {{ mode === 'create' ? 'Cadastro de profissional' : 'Edição de profissional' }}
          </div>
          <div class="text-sm text-surface-600 dark:text-surface-400">
            Configure os serviços oferecidos, os dias de atendimento e a jornada de trabalho.
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4">
          <div class="space-y-1">
            <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Nome</label>
            <input pInputText class="w-full" formControlName="name" placeholder="Ex.: João barbeiro" />
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Especialidades</label>
            <div class="grid gap-2 rounded-2xl border border-surface-200 p-4 dark:border-surface-700 md:grid-cols-2">
              @for (service of activeServices; track service.id) {
                <div class="flex items-center gap-2">
                  <p-checkbox
                    [inputId]="'service-' + service.id"
                    [binary]="true"
                    [ngModel]="selectedServiceIds().includes(service.id)"
                    [ngModelOptions]="{ standalone: true }"
                    (onChange)="toggleService(service.id, !!$event.checked)"
                  ></p-checkbox>
                  <label [for]="'service-' + service.id" class="text-sm text-surface-700 dark:text-surface-200">
                    {{ service.name }}
                  </label>
                </div>
              }
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Dias de atendimento</label>
            <div class="grid gap-2 rounded-2xl border border-surface-200 p-4 dark:border-surface-700 md:grid-cols-3">
              @for (day of weekdayOptions; track day.value) {
                <div class="flex items-center gap-2">
                  <p-checkbox
                    [inputId]="'day-' + day.value"
                    [binary]="true"
                    [ngModel]="selectedWorkDays().includes(day.value)"
                    [ngModelOptions]="{ standalone: true }"
                    (onChange)="toggleWorkDay(day.value, !!$event.checked)"
                  ></p-checkbox>
                  <label [for]="'day-' + day.value" class="text-sm text-surface-700 dark:text-surface-200">
                    {{ day.label }}
                  </label>
                </div>
              }
            </div>
          </div>

          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="space-y-1">
              <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Horário de início</label>
              <input pInputText class="w-full" type="time" formControlName="workStartTime" />
            </div>

            <div class="space-y-1">
              <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Horário de fim</label>
              <input pInputText class="w-full" type="time" formControlName="workEndTime" />
            </div>
          </div>

          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="space-y-1">
              <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Início do intervalo</label>
              <input pInputText class="w-full" type="time" formControlName="breakStartTime" />
            </div>

            <div class="space-y-1">
              <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Fim do intervalo</label>
              <input pInputText class="w-full" type="time" formControlName="breakEndTime" />
            </div>
          </div>

          <div class="space-y-1">
            <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Status</label>
            <p-select class="w-full" [options]="statusOptions" formControlName="status" optionLabel="label" optionValue="value"></p-select>
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 border-t border-surface-200 pt-4 dark:border-surface-700">
          <button pButton type="button" label="Cancelar" class="p-button-text" (click)="handleCancel()"></button>
          <button pButton type="submit" [label]="mode === 'create' ? 'Criar' : 'Salvar'" [disabled]="form.invalid"></button>
        </div>
      </form>
    </p-dialog>
  `,
})
export class ProfessionalDialogComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();

  @Input() mode: Mode = 'create';
  @Input() professional: ProfessionalEntity | null = null;
  @Input() activeServices: ActiveServiceOption[] = [];

  @Output() save = new EventEmitter<CreateProfessionalDto | UpdateProfessionalDto>();
  @Output() cancel = new EventEmitter<void>();

  readonly weekdayOptions = WEEKDAY_OPTIONS;

  readonly statusOptions: { label: string; value: ProfessionalStatus }[] = [
    { label: 'Ativo', value: 'ACTIVE' },
    { label: 'Inativo', value: 'INACTIVE' },
  ];

  readonly form = this.fb.group({
    name: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(2)]),
    serviceIds: this.fb.nonNullable.control<string[]>([], [Validators.required]),
    workDays: this.fb.nonNullable.control<Weekday[]>([], [Validators.required]),
    workStartTime: this.fb.nonNullable.control('08:00', [Validators.required]),
    workEndTime: this.fb.nonNullable.control('18:00', [Validators.required]),
    breakStartTime: this.fb.control<string | null>(null),
    breakEndTime: this.fb.control<string | null>(null),
    status: this.fb.nonNullable.control<ProfessionalStatus>('ACTIVE', [Validators.required]),
  });

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['visible'] && this.visible) || (changes['professional'] && this.visible) || (changes['mode'] && this.visible)) {
      this.syncForm();
    }
  }

  selectedServiceIds() {
    return this.form.controls.serviceIds.getRawValue();
  }

  selectedWorkDays() {
    return this.form.controls.workDays.getRawValue();
  }

  toggleService(serviceId: string, checked: boolean): void {
    const current = this.selectedServiceIds();
    const next = checked
      ? Array.from(new Set([...current, serviceId]))
      : current.filter((item) => item !== serviceId);
    this.form.controls.serviceIds.setValue(next);
  }

  toggleWorkDay(day: Weekday, checked: boolean): void {
    const current = this.selectedWorkDays();
    const next = checked
      ? Array.from(new Set([...current, day]))
      : current.filter((item) => item !== day);
    this.form.controls.workDays.setValue(next);
  }

  handleCancel(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.cancel.emit();
  }

  handleSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const payload = {
      ...value,
      breakStartTime: value.breakStartTime || null,
      breakEndTime: value.breakEndTime || null,
    };

    if (this.mode === 'create') {
      this.save.emit(payload);
      return;
    }

    this.save.emit({
      id: this.professional!.id,
      ...payload,
    });
  }

  private syncForm(): void {
    const professional = this.professional;
    this.form.reset({
      name: professional?.name ?? '',
      serviceIds: professional?.specialties.map((item) => item.serviceId) ?? [],
      workDays: professional?.workDays ?? [],
      workStartTime: professional?.workStartTime ?? '08:00',
      workEndTime: professional?.workEndTime ?? '18:00',
      breakStartTime: professional?.breakStartTime ?? null,
      breakEndTime: professional?.breakEndTime ?? null,
      status: professional?.status ?? 'ACTIVE',
    });
  }
}
