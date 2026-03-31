import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputMaskModule } from 'primeng/inputmask';
import { TextareaModule } from 'primeng/textarea';

import { CreateCustomerDto, CustomerEntity, UpdateCustomerDto } from './customers.model';

type Mode = 'create' | 'edit';

@Component({
  selector: 'app-customer-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    InputMaskModule,
    TextareaModule,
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
      [header]="mode === 'create' ? 'Novo cliente' : 'Editar cliente'"
    >
      <form [formGroup]="form" (ngSubmit)="handleSubmit()" class="space-y-5">
        <div class="space-y-1">
          <div class="text-lg font-semibold text-surface-900 dark:text-surface-0">
            {{ mode === 'create' ? 'Cadastro de cliente' : 'Edicao de cliente' }}
          </div>
          <div class="text-sm text-surface-600 dark:text-surface-400">
            Cadastre rapidamente seus clientes para montar a carteira e agilizar os agendamentos.
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4">
          <div class="space-y-1">
            <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Nome do cliente</label>
            <input pInputText class="w-full" formControlName="name" placeholder="Ex.: Maria Oliveira" />
          </div>

          <div class="space-y-1">
            <label class="text-sm font-medium text-surface-900 dark:text-surface-0">WhatsApp</label>
            <p-inputmask formControlName="phone" mask="(99) 99999-9999" placeholder="(99) 99999-9999" styleClass="w-full"></p-inputmask>
          </div>

          <div class="space-y-1">
            <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Observacao</label>
            <textarea
              pTextarea
              rows="4"
              class="w-full"
              formControlName="notes"
              placeholder="Anote preferencias, alergias, restricoes ou qualquer detalhe importante."
            ></textarea>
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
export class CustomerDialogComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();

  @Input() mode: Mode = 'create';
  @Input() customer: CustomerEntity | null = null;

  @Output() save = new EventEmitter<CreateCustomerDto | UpdateCustomerDto>();
  @Output() cancel = new EventEmitter<void>();

  readonly form = this.fb.group({
    name: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(2)]),
    phone: this.fb.nonNullable.control('', [Validators.required]),
    notes: this.fb.control<string | null>(null),
  });

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['visible'] && this.visible) || (changes['customer'] && this.visible) || (changes['mode'] && this.visible)) {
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
    const payload = {
      ...value,
      notes: value.notes?.trim() ? value.notes.trim() : null,
    };

    if (this.mode === 'create') {
      this.save.emit(payload);
      return;
    }

    this.save.emit({
      id: this.customer!.id,
      ...payload,
    });
  }

  private syncForm(): void {
    const customer = this.customer;
    this.form.reset({
      name: customer?.name ?? '',
      phone: this.formatPhone(customer?.phone ?? ''),
      notes: customer?.notes ?? null,
    });
  }

  private formatPhone(phone: string): string {
    const digits = phone.replace(/\D/g, '').slice(0, 11);

    if (digits.length <= 2) {
      return digits;
    }

    if (digits.length <= 7) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    }

    if (digits.length <= 10) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }

    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
}
