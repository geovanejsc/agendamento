import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastService } from '@/app/core/http/toast.service';
import { UserDialogComponent } from './user-dialog.component';
import { AvailableRole, CreateTenantUserDto, UpdateTenantUserDto, UserEntity } from './users.model';
import { UsersService } from './users.service';

@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, TagModule, UserDialogComponent],
  template: `
    <section class="space-y-6">
      <div class="flex items-start justify-between gap-4">
        <div>
          <div class="text-2xl font-semibold">Usuarios</div>
          <div class="mt-1 text-sm opacity-70">Gerencie os usuarios internos do tenant e o tipo de acesso de cada um.</div>
        </div>

        <button pButton type="button" icon="pi pi-plus" label="Novo usuario" (click)="openCreate()"></button>
      </div>

      <p-table
        [value]="users()"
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
            <th>Email</th>
            <th>Perfil</th>
            <th>Status</th>
            <th>Criado em</th>
            <th class="text-right">Acoes</th>
          </tr>
        </ng-template>

        <ng-template pTemplate="body" let-user>
          <tr>
            <td class="font-semibold">{{ user.name }}</td>
            <td>{{ user.email }}</td>
            <td><p-tag [value]="user.role"></p-tag></td>
            <td><p-tag [value]="user.status" [severity]="user.status === 'ACTIVE' ? 'success' : 'secondary'"></p-tag></td>
            <td>{{ user.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
            <td class="text-right">
              <button pButton type="button" class="p-button-text p-button-sm" icon="pi pi-pencil" (click)="openEdit(user)"></button>
            </td>
          </tr>
        </ng-template>

        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="6" class="p-6 text-center text-sm opacity-70">Nenhum usuario cadastrado para este tenant.</td>
          </tr>
        </ng-template>
      </p-table>

      <app-user-dialog
        [(visible)]="dialogOpen"
        [mode]="dialogMode()"
        [user]="editingUser()"
        [availableRoles]="availableRoles()"
        (save)="onSave($event)">
      </app-user-dialog>
    </section>
  `
})
export class UsersPageComponent {
  private readonly usersService = inject(UsersService);
  private readonly toast = inject(ToastService);

  readonly users = signal<UserEntity[]>([]);
  readonly availableRoles = signal<AvailableRole[]>([]);
  readonly totalRecords = signal(0);
  readonly page = signal(1);
  readonly pageSize = signal(10);
  readonly first = signal(0);
  readonly dialogOpen = signal(false);
  readonly dialogMode = signal<'create' | 'edit'>('create');
  readonly editingUser = signal<UserEntity | null>(null);

  constructor() {
    void this.loadPage();
  }

  openCreate(): void {
    this.dialogMode.set('create');
    this.editingUser.set(null);
    this.dialogOpen.set(true);
  }

  openEdit(user: UserEntity): void {
    this.dialogMode.set('edit');
    this.editingUser.set(user);
    this.dialogOpen.set(true);
  }

  onSave(payload: CreateTenantUserDto | UpdateTenantUserDto): void {
    void this.saveUser(payload);
  }

  onPage(event: { first?: number; rows?: number }): void {
    const rows = event.rows ?? this.pageSize();
    const first = event.first ?? 0;
    this.pageSize.set(rows);
    this.first.set(first);
    this.page.set(Math.floor(first / Math.max(rows, 1)) + 1);
    void this.loadUsers();
  }

  private async loadPage(): Promise<void> {
    await Promise.all([this.loadUsers(), this.loadRoles()]);
  }

  private async loadUsers(): Promise<void> {
    const result = await firstValueFrom(
      this.usersService.list({
        page: this.page(),
        pageSize: this.pageSize(),
      }),
    );

    this.users.set(result.items);
    this.totalRecords.set(result.meta.totalItems);
    this.page.set(result.meta.page);
    this.pageSize.set(result.meta.pageSize);
    this.first.set((result.meta.page - 1) * result.meta.pageSize);
  }

  private async loadRoles(): Promise<void> {
    const roles = await firstValueFrom(this.usersService.listRoles());
    this.availableRoles.set(roles);
  }

  private async saveUser(payload: CreateTenantUserDto | UpdateTenantUserDto): Promise<void> {
    if (this.dialogMode() === 'create') {
      const result = await firstValueFrom(this.usersService.create(payload as CreateTenantUserDto));
      this.toast.success(result.message);
    } else {
      await firstValueFrom(this.usersService.update(payload as UpdateTenantUserDto));
      this.toast.success('Usuario atualizado com sucesso.');
    }

    this.dialogOpen.set(false);
    this.editingUser.set(null);
    await this.loadUsers();
  }
}
