import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';
import { ProfileOverview } from './profile.model';
import { ProfileService } from './profile.service';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    SkeletonModule,
    TagModule,
    InputTextModule,
    ButtonModule,
  ],
  template: `
    <section class="space-y-6">
      <div>
        <div class="text-2xl font-semibold">Meu Perfil</div>
        <div class="mt-1 text-sm opacity-70">Dados pessoais da conta autenticada.</div>
      </div>

      @if (loading()) {
        <p-card styleClass="rounded-2xl"><p-skeleton height="14rem"></p-skeleton></p-card>
      } @else if (profile()) {
        <p-card styleClass="rounded-2xl">
          <div class="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div class="space-y-4">
              <div>
                <div class="text-sm opacity-60">Usuario</div>
                <div class="mt-2 text-lg font-semibold">{{ profile()!.email }}</div>
                <div class="mt-2 text-sm opacity-70">Perfil: {{ profile()!.role }}</div>
                <div class="mt-3"><p-tag [value]="profile()!.status"></p-tag></div>
              </div>

              <form [formGroup]="form" class="space-y-4" (ngSubmit)="save()">
                <div class="field">
                  <label for="name" class="mb-2 block text-sm font-medium">Nome</label>
                  <input id="name" pInputText class="w-full" formControlName="name" />
                </div>

                <div class="field">
                  <label for="phone" class="mb-2 block text-sm font-medium">Telefone</label>
                  <input id="phone" pInputText class="w-full" formControlName="phone" />
                </div>

                <div class="flex items-center gap-3">
                  <button pButton type="submit" label="Salvar" [loading]="saving()" [disabled]="form.invalid || saving()"></button>
                  @if (savedMessage()) {
                    <span class="text-sm text-green-600">{{ savedMessage() }}</span>
                  }
                </div>
              </form>
            </div>
          </div>
        </p-card>
      } @else {
        <p-card styleClass="rounded-2xl">
          <div class="text-lg font-semibold">Nao foi possivel carregar o perfil</div>
          <div class="mt-2 text-sm opacity-70">Tente atualizar a tela depois de autenticar novamente.</div>
        </p-card>
      }
    </section>
  `,
})
export class ProfilePage {
  private readonly profileService = inject(ProfileService);
  private readonly formBuilder = inject(FormBuilder);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly savedMessage = signal('');
  readonly profile = signal<ProfileOverview | null>(null);
  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.minLength(2), Validators.maxLength(120)]],
    phone: [''],
  });

  constructor() {
    void this.load();
  }

  async load() {
    this.loading.set(true);
    this.savedMessage.set('');
    try {
      const profile = await firstValueFrom(this.profileService.getProfileOverview());
      this.profile.set(profile);
      this.form.patchValue({
        name: profile.name,
        phone: profile.phone,
      });
    } finally {
      this.loading.set(false);
    }
  }

  async save() {
    if (this.form.invalid || !this.profile()) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.savedMessage.set('');

    try {
      const current = this.profile()!;
      const rawPhone = this.form.getRawValue().phone.trim();
      const updated = await firstValueFrom(
        this.profileService.updateMyProfile({
          name: this.form.getRawValue().name,
          phone: rawPhone.length > 0 ? rawPhone : undefined,
          role: current.role,
        }),
      );

      this.profile.set(updated);
      this.form.patchValue({
        name: updated.name,
        phone: updated.phone,
      });
      this.savedMessage.set('Perfil atualizado com sucesso.');
    } finally {
      this.saving.set(false);
    }
  }
}
