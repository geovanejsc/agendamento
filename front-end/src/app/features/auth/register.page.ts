import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  Validators,
  NonNullableFormBuilder,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageModule } from 'primeng/message';
import { InputMaskModule } from 'primeng/inputmask';

import { ToastService } from '@/app/core/http/toast.service';
import { AuthService } from './auth.service';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    InputTextModule,
    PasswordModule,
    CheckboxModule,
    MessageModule,
    InputMaskModule,
  ],
  template: `
    <div class="min-h-screen bg-surface-100 p-3 sm:p-5 lg:p-6">
      <div class="mx-auto flex min-h-[calc(100vh-1.5rem)] max-w-7xl overflow-hidden rounded-[2rem] bg-surface-0 shadow-2xl shadow-surface-900/10 ring-1 ring-surface-200 lg:min-h-[calc(100vh-3rem)]">
        <section class="relative hidden flex-1 overflow-hidden lg:flex">
          <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.28),_transparent_30%),radial-gradient(circle_at_82%_18%,_rgba(245,158,11,0.18),_transparent_22%),linear-gradient(135deg,_#0f172a_0%,_#111827_38%,_#1f2937_100%)]"></div>
          <div class="absolute inset-0 bg-[linear-gradient(to_top,_rgba(2,6,23,0.82),_rgba(2,6,23,0.3)_48%,_rgba(255,255,255,0.04)_100%)]"></div>
          <div class="absolute inset-x-0 bottom-0 h-48 bg-[linear-gradient(to_top,_rgba(15,23,42,0.92),_transparent)]"></div>
          <div class="absolute -left-20 top-16 h-56 w-56 rounded-full bg-cyan-300/10 blur-3xl"></div>
          <div class="absolute right-10 top-24 h-40 w-40 rounded-full bg-amber-300/20 blur-3xl"></div>
          <div class="absolute left-12 right-12 top-24 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>

          <div class="relative flex h-full w-full flex-col justify-between p-8 xl:p-12">
            <div class="flex items-center gap-3 text-white">
              <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/12 backdrop-blur-md ring-1 ring-white/20 shadow-lg shadow-black/20">
                <i class="pi pi-calendar text-lg"></i>
              </div>
              <div>
                <div class="text-xl font-semibold tracking-tight">AgendaPro</div>
                <div class="text-sm text-slate-200/80">Sistema para você gerenciar sua agenda.</div>
              </div>
            </div>

            <div class="max-w-xl">
              <div class="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-slate-100 backdrop-blur-md ring-1 ring-white/15 shadow-lg shadow-black/10">
                <span class="h-2 w-2 rounded-full bg-emerald-300"></span>
                Plataforma completa para operação do negócio
              </div>

              <h1 class="max-w-lg text-5xl font-semibold leading-tight text-white drop-shadow-[0_10px_30px_rgba(0,0,0,0.35)] xl:text-6xl">
                Comece sua operação com uma base pronta para crescer.
              </h1>

              <p class="mt-4 max-w-xl text-lg leading-8 text-slate-200/88">
                Cadastre sua empresa, organize a equipe e prepare uma jornada profissional desde o primeiro agendamento.
              </p>

              <div class="mt-10 flex flex-wrap gap-3 text-sm text-white/88">
                <div class="rounded-full bg-white/10 px-4 py-2 text-slate-100 backdrop-blur-md ring-1 ring-white/15">Agenda online</div>
                <div class="rounded-full bg-white/10 px-4 py-2 text-slate-100 backdrop-blur-md ring-1 ring-white/15">Profissionais</div>
                <div class="rounded-full bg-white/10 px-4 py-2 text-slate-100 backdrop-blur-md ring-1 ring-white/15">Serviços</div>
                <div class="rounded-full bg-white/10 px-4 py-2 text-slate-100 backdrop-blur-md ring-1 ring-white/15">Clientes</div>
              </div>
            </div>
          </div>
        </section>

        <section class="flex w-full items-center justify-center bg-surface-0 px-5 py-8 sm:px-8 lg:max-w-[40rem] lg:px-10 xl:px-14">
          <div class="w-full max-w-xl">
            <div class="mb-8 text-center lg:text-left">
              <div class="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary text-primary-contrast shadow-lg shadow-primary/25 lg:mx-0">
                <i class="pi pi-building text-xl"></i>
              </div>
              <h2 class="text-3xl font-semibold tracking-tight text-surface-900">Criar sua conta</h2>
              <p class="mt-2 text-sm leading-6 text-surface-500">
                Preencha os dados iniciais para ativar seu ambiente no AgendaPro.
              </p>
            </div>

            <p-message *ngIf="formError()" severity="error" [text]="formError()!" styleClass="w-full mb-4" />

            <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-5">
              <div class="grid gap-4 md:grid-cols-2">
                <div class="space-y-2">
                  <label class="text-sm font-medium text-surface-800">Nome da empresa</label>
                  <input pInputText class="w-full !rounded-2xl !border-surface-200 !bg-surface-50 px-4 py-3" formControlName="name" placeholder="Sua empresa ou nome" autocomplete="organization" />
                  <div class="text-xs text-red-600" *ngIf="showError('name')">Informe o nome.</div>
                </div>

                <div class="space-y-2">
                  <div class="flex items-center justify-between gap-3">
                    <label class="text-sm font-medium text-surface-800">Documento</label>
                    <span class="text-xs uppercase tracking-[0.18em] text-surface-400">{{ documentInfoLabel() }}</span>
                  </div>
                  <input
                    pInputText
                    class="w-full !rounded-2xl !border-surface-200 !bg-surface-50 px-4 py-3"
                    formControlName="document"
                    [placeholder]="documentPlaceholder()"
                    autocomplete="off"
                    inputmode="numeric"
                    (input)="onDocumentInput()"
                  />
                  <div class="text-xs text-red-600" *ngIf="showError('document')">Informe um CPF ou CNPJ válido.</div>
                </div>
              </div>

              <div class="grid gap-4 md:grid-cols-2">
                <div class="space-y-2">
                  <label class="text-sm font-medium text-surface-800">Telefone</label>
                  <p-inputmask formControlName="phone" mask="(99) 99999-9999" placeholder="(99) 99999-9999" styleClass="w-full"></p-inputmask>
                  <div class="text-xs text-red-600" *ngIf="showError('phone')">Informe um telefone válido.</div>
                </div>

                <div class="space-y-2">
                  <label class="text-sm font-medium text-surface-800">E-mail</label>
                  <input pInputText class="w-full !rounded-2xl !border-surface-200 !bg-surface-50 px-4 py-3" type="email" formControlName="email" placeholder="voce@agendapro.com" autocomplete="email" />
                  <div class="text-xs text-red-600" *ngIf="showError('email')">Informe um e-mail válido.</div>
                </div>
              </div>

              <div class="grid gap-4 md:grid-cols-2">
                <div class="space-y-2">
                  <label class="text-sm font-medium text-surface-800">Senha</label>
                  <p-password styleClass="w-full" inputStyleClass="w-full !rounded-2xl !border-surface-200 !bg-surface-50 px-4 py-3" formControlName="password" [toggleMask]="true" [feedback]="false" placeholder="Crie uma senha" autocomplete="new-password" />
                  <div class="text-xs text-red-600" *ngIf="showError('password')">A senha deve ter no minimo 8 caracteres.</div>
                </div>

                <div class="space-y-2">
                  <label class="text-sm font-medium text-surface-800">Confirmar senha</label>
                  <p-password styleClass="w-full" inputStyleClass="w-full !rounded-2xl !border-surface-200 !bg-surface-50 px-4 py-3" formControlName="confirmPassword" [toggleMask]="true" [feedback]="false" placeholder="Repita a senha" autocomplete="new-password" />
                  <div class="text-xs text-red-600" *ngIf="form.hasError('passwordMismatch') && (form.touched || form.dirty)">As senhas não conferem.</div>
                </div>
              </div>

              <div class="rounded-2xl border border-surface-200 bg-surface-50 px-4 py-3">
                <div class="flex items-start gap-3">
                  <p-checkbox formControlName="acceptTerms" [binary]="true"></p-checkbox>
                  <div class="text-sm text-surface-600">
                    Concordo com os termos de uso e política de privacidade.
                    <div class="text-xs text-red-600 mt-1" *ngIf="showError('acceptTerms')">Você precisa aceitar para continuar.</div>
                  </div>
                </div>
              </div>

              <button pButton type="submit" class="w-full !rounded-2xl !border-0 !bg-primary !py-3 !text-primary-contrast shadow-lg shadow-primary/25" label="Criar conta" icon="pi pi-check" [loading]="loading()"></button>
            </form>

            <div class="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-900">
              Fique tranquilo: seus dados não serão divulgados nem utilizados para outros fins.
            </div>

            <div class="mt-8 border-t border-surface-200 pt-6 text-center text-sm text-surface-500">
              Já tem conta?
              <a class="font-medium text-primary hover:underline" routerLink="/auth/login">Entrar</a>
            </div>

            <div class="mt-8 text-center text-xs tracking-[0.18em] text-surface-400">
              AGENDAPRO © 2026
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
})
export class RegisterPage {
  private fb = inject(NonNullableFormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);

  loading = signal(false);
  formError = signal<string | null>(null);
  documentPlaceholder = signal('000.000.000-00');
  documentInfoLabel = signal('CPF ou CNPJ');

  form = this.fb.group(
    {
      name: this.fb.control('', [Validators.required]),
      document: this.fb.control('', [Validators.required, Validators.minLength(11)]),
      phone: this.fb.control('', [Validators.required]),
      email: this.fb.control('', [Validators.required, Validators.email]),
      password: this.fb.control('', [Validators.required, Validators.minLength(8)]),
      confirmPassword: this.fb.control('', [Validators.required]),
      acceptTerms: this.fb.control(false, [Validators.requiredTrue]),
    },
    { validators: [passwordMatchValidator] }
  );

  showError(control: keyof typeof this.form.controls): boolean {
    const c = this.form.get(control as string);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  onDocumentInput() {
    const control = this.form.controls.document;
    const rawValue = control.getRawValue();
    const digits = rawValue.replace(/\D/g, '').slice(0, 14);
    const isCnpj = digits.length > 11;

    this.documentPlaceholder.set(isCnpj ? '00.000.000/0000-00' : '000.000.000-00');
    this.documentInfoLabel.set(isCnpj ? 'CNPJ' : 'CPF');

    const formattedValue = isCnpj ? formatCnpj(digits) : formatCpf(digits);
    if (formattedValue !== rawValue) {
      control.setValue(formattedValue, { emitEvent: false });
    }
  }

  async submit() {
    this.formError.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);

    try {
      const rawDocument = this.form.getRawValue().document.replace(/\D/g, '');
      const rawPhone = this.form.getRawValue().phone.replace(/\D/g, '');

      await firstValueFrom(
        this.authService.registerTenant({
          name: this.form.getRawValue().name,
          document: rawDocument,
          documentType: rawDocument.length <= 11 ? 'CPF' : 'CNPJ',
          phone: rawPhone,
          email: this.form.getRawValue().email,
          password: this.form.getRawValue().password,
        })
      );

      this.toastService.success('Conta criada com sucesso. Verifique seu email para validar o acesso.', 'Sucesso', 7000);
      await this.router.navigate(['/auth/login'], { queryParams: { registered: '1' } });
    } catch (error: any) {
      this.formError.set(error?.error?.message ?? 'Não foi possível criar a conta agora.');
    } finally {
      this.loading.set(false);
    }
  }
}

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;
  if (!password || !confirm) return null;
  return password === confirm ? null : { passwordMismatch: true };
}

function formatCpf(value: string): string {
  if (value.length <= 3) return value;
  if (value.length <= 6) return `${value.slice(0, 3)}.${value.slice(3)}`;
  if (value.length <= 9) return `${value.slice(0, 3)}.${value.slice(3, 6)}.${value.slice(6)}`;
  return `${value.slice(0, 3)}.${value.slice(3, 6)}.${value.slice(6, 9)}-${value.slice(9, 11)}`;
}

function formatCnpj(value: string): string {
  if (value.length <= 2) return value;
  if (value.length <= 5) return `${value.slice(0, 2)}.${value.slice(2)}`;
  if (value.length <= 8) return `${value.slice(0, 2)}.${value.slice(2, 5)}.${value.slice(5)}`;
  if (value.length <= 12) return `${value.slice(0, 2)}.${value.slice(2, 5)}.${value.slice(5, 8)}/${value.slice(8)}`;
  return `${value.slice(0, 2)}.${value.slice(2, 5)}.${value.slice(5, 8)}/${value.slice(8, 12)}-${value.slice(12, 14)}`;
}
