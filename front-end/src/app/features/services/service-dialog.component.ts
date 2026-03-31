import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';

import { CreateServiceDto, ServiceEntity, ServiceStatus, UpdateServiceDto } from './services.model';

type Mode = 'create' | 'edit';

@Component({
  selector: 'app-service-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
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
      styleClass="w-[95vw] max-w-xl"
      [header]="mode === 'create' ? 'Novo serviço' : 'Editar serviço'"
    >
      <form [formGroup]="form" (ngSubmit)="handleSubmit()" class="space-y-5">
        <div class="space-y-1">
          <div class="text-lg font-semibold text-surface-900 dark:text-surface-0">
            {{ mode === 'create' ? 'Cadastro de serviço' : 'Edição de serviço' }}
          </div>
          <div class="text-sm text-surface-600 dark:text-surface-400">
            Configure os dados principais do serviço disponibilizado pelo negócio.
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4">
          <div class="space-y-1">
            <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Nome do serviço</label>
            <input pInputText class="w-full" formControlName="name" placeholder="Ex.: Corte tradicional" />
          </div>

          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="space-y-1">
              <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Duração em minutos</label>
              <p-inputnumber
                formControlName="durationInMinutes"
                inputStyleClass="w-full"
                styleClass="w-full"
                [useGrouping]="false"
                [min]="1"
                suffix=" min"
                placeholder="30"
              ></p-inputnumber>
            </div>

            <div class="space-y-1">
              <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Preço</label>
              <p-inputnumber
                formControlName="priceInCents"
                inputStyleClass="w-full"
                styleClass="w-full"
                mode="currency"
                currency="BRL"
                locale="pt-BR"
                [min]="0"
                [minFractionDigits]="2"
                [maxFractionDigits]="2"
              ></p-inputnumber>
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
export class ServiceDialogComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();

  @Input() mode: Mode = 'create';
  @Input() service: ServiceEntity | null = null;

  @Output() save = new EventEmitter<CreateServiceDto | UpdateServiceDto>();
  @Output() cancel = new EventEmitter<void>();

  readonly statusOptions: { label: string; value: ServiceStatus }[] = [
    { label: 'Ativo', value: 'ACTIVE' },
    { label: 'Inativo', value: 'INACTIVE' },
  ];

  readonly form = this.fb.group({
    name: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(2)]),
    durationInMinutes: this.fb.nonNullable.control(30, [Validators.required, Validators.min(1)]),
    priceInCents: this.fb.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    status: this.fb.nonNullable.control<ServiceStatus>('ACTIVE', [Validators.required]),
  });

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['visible'] && this.visible) || (changes['service'] && this.visible) || (changes['mode'] && this.visible)) {
      this.syncForm();
    }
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

    if (this.mode === 'create') {
      this.save.emit(value);
      return;
    }

    this.save.emit({
      id: this.service!.id,
      ...value,
    });
  }

  private syncForm(): void {
    const service = this.service;
    this.form.reset({
      name: service?.name ?? '',
      durationInMinutes: service?.durationInMinutes ?? 30,
      priceInCents: service ? service.priceInCents / 100 : 0,
      status: service?.status ?? 'ACTIVE',
    });
  }
}
