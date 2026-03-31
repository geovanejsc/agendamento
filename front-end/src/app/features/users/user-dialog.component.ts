import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';

import { APP_ROLES } from '@/app/core/auth/role';
import { AvailableRole, CreateTenantUserDto, UpdateTenantUserDto, UserAccessType, UserEntity, UserStatus } from './users.model';

type Mode = 'create' | 'edit';

@Component({
  selector: 'app-user-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DialogModule, ButtonModule, InputTextModule, SelectModule],
  template: `
    <p-dialog
      [(visible)]="visible"
      [modal]="true"
      [draggable]="false"
      [resizable]="false"
      [dismissableMask]="false"
      [closable]="false"
      styleClass="w-[95vw] max-w-xl"
      [header]="mode === 'create' ? 'Novo usuario' : 'Editar usuario'"
    >
      <form [formGroup]="form" (ngSubmit)="handleSubmit()" class="space-y-5">
        <div class="space-y-1">
          <div class="text-lg font-semibold text-surface-900 dark:text-surface-0">
            {{ mode === 'create' ? 'Cadastro de usuario' : 'Edicao de usuario' }}
          </div>
          <div class="text-sm text-surface-600 dark:text-surface-400">
            Configure os dados principais e o tipo de acesso do usuario ao tenant.
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4">
          <div class="space-y-1">
            <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Nome</label>
            <input pInputText class="w-full" formControlName="name" placeholder="Ex.: Joao da Silva" />
          </div>

          <div class="space-y-1">
            <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Email</label>
            <input pInputText class="w-full" formControlName="email" placeholder="ex.: joao@empresa.com" [readonly]="mode === 'edit'" />
          </div>

          <div class="space-y-1">
            <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Perfil</label>
            <p-select class="w-full" [options]="roleOptions" formControlName="role" optionLabel="label" optionValue="value"></p-select>
          </div>

          @if (mode === 'edit') {
            <div class="space-y-1">
              <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Status</label>
              <p-select class="w-full" [options]="statusOptions" formControlName="status" optionLabel="label" optionValue="value"></p-select>
            </div>
          }

          @if (mode === 'create') {
            <div class="space-y-1">
              <label class="text-sm font-medium text-surface-900 dark:text-surface-0">Tipo de acesso</label>
              <p-select class="w-full" [options]="accessTypeOptions" formControlName="accessType" optionLabel="label" optionValue="value"></p-select>
            </div>
          }
        </div>

        <div class="flex items-center justify-end gap-2 border-t border-surface-200 pt-4 dark:border-surface-700">
          <button pButton type="button" label="Cancelar" class="p-button-text" (click)="handleCancel()"></button>
          <button pButton type="submit" [label]="mode === 'create' ? 'Criar' : 'Salvar'" [disabled]="form.invalid"></button>
        </div>
      </form>
    </p-dialog>
  `
})
export class UserDialogComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();

  @Input() mode: Mode = 'create';
  @Input() user: UserEntity | null = null;
  @Input() availableRoles: AvailableRole[] = [];

  @Output() save = new EventEmitter<CreateTenantUserDto | UpdateTenantUserDto>();
  @Output() cancel = new EventEmitter<void>();

  get roleOptions() {
    return this.availableRoles.map((role) => ({
      label: role.name,
      value: role.code,
    }));
  }

  readonly statusOptions = [
    { label: 'Ativo', value: 'ACTIVE' },
    { label: 'Inativo', value: 'INACTIVE' }
  ];

  readonly accessTypeOptions: { label: string; value: UserAccessType }[] = [
    { label: 'Convite', value: 'INVITE' },
    { label: 'Magic link', value: 'MAGIC_LINK' }
  ];

  readonly form = this.fb.group({
    name: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(2)]),
    email: this.fb.nonNullable.control('', [Validators.required, Validators.email]),
    role: this.fb.nonNullable.control<string>(APP_ROLES.USER, [Validators.required]),
    status: this.fb.nonNullable.control<UserStatus>('ACTIVE'),
    accessType: this.fb.nonNullable.control<UserAccessType>('INVITE'),
  });

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['visible'] && this.visible) || (changes['user'] && this.visible) || (changes['mode'] && this.visible) || changes['availableRoles']) {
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
      this.save.emit({
        name: value.name,
        email: value.email,
        role: value.role,
        accessType: value.accessType,
      });
      return;
    }

    this.save.emit({
      id: this.user!.id,
      name: value.name,
      role: value.role,
      status: value.status,
    });
  }

  private syncForm(): void {
    const user = this.user;
    const defaultRole = this.availableRoles[0]?.code ?? APP_ROLES.USER;
    this.form.reset({
      name: user?.name ?? '',
      email: user?.email ?? '',
      role: user?.role ?? defaultRole,
      status: user?.status ?? 'ACTIVE',
      accessType: 'INVITE',
    });
  }
}
