import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, Validators, NonNullableFormBuilder } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageModule } from 'primeng/message';

import { AuthService } from '../../core/auth/auth.service';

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
                Gestão de agenda, equipe e atendimentos
              </div>

              <h1 class="max-w-lg text-5xl font-semibold leading-tight text-white drop-shadow-[0_10px_30px_rgba(0,0,0,0.35)] xl:text-6xl">
                Organize sua rotina e encante cada cliente.
              </h1>

              <p class="mt-4 max-w-xl text-lg leading-8 text-slate-200/88">
                Centralize agendamentos, profissionais, horários e relacionamento em uma experiência simples para o time e elegante para o cliente.
              </p>

              <div class="mt-10 flex flex-wrap gap-3 text-sm text-white/88">
                <div class="rounded-full bg-white/10 px-4 py-2 text-slate-100 backdrop-blur-md ring-1 ring-white/15">Agendamentos</div>
                <div class="rounded-full bg-white/10 px-4 py-2 text-slate-100 backdrop-blur-md ring-1 ring-white/15">Equipe</div>
                <div class="rounded-full bg-white/10 px-4 py-2 text-slate-100 backdrop-blur-md ring-1 ring-white/15">Horários</div>
                <div class="rounded-full bg-white/10 px-4 py-2 text-slate-100 backdrop-blur-md ring-1 ring-white/15">Clientes</div>
              </div>
            </div>
          </div>
        </section>

        <section class="flex w-full items-center justify-center bg-surface-0 px-5 py-8 sm:px-8 lg:max-w-[35rem] lg:px-10 xl:px-14">
          <div class="w-full max-w-md">
            <div class="mb-8 text-center lg:text-left">
              <div class="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary text-primary-contrast shadow-lg shadow-primary/25 lg:mx-0">
                <i class="pi pi-calendar text-xl"></i>
              </div>
              <h2 class="text-3xl font-semibold tracking-tight text-surface-900">Entrar na sua conta</h2>
              <p class="mt-2 text-sm leading-6 text-surface-500">
                Acesse o painel do seu negócio e continue de onde parou.
              </p>
            </div>

            <p-message
              *ngIf="successMessage()"
              severity="success"
              [text]="successMessage()!"
              styleClass="w-full mb-4"
            ></p-message>

            <p-message
              *ngIf="formError()"
              severity="error"
              [text]="formError()!"
              styleClass="w-full mb-4"
            ></p-message>

            <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-5">
              <div class="space-y-2">
                <label class="text-sm font-medium text-surface-800">E-mail</label>
                <input
                  pInputText
                  class="w-full !rounded-2xl !border-surface-200 !bg-surface-50 px-4 py-3"
                  type="email"
                  formControlName="email"
                  placeholder="voce@agendapro.com"
                  autocomplete="email"
                />
                <div class="text-xs text-red-600" *ngIf="showError('email')">
                  Informe um e-mail válido.
                </div>
              </div>

              <div class="space-y-2">
                <div class="flex items-center justify-between gap-3">
                  <label class="text-sm font-medium text-surface-800">Senha</label>
                  <a class="text-sm font-medium text-primary hover:underline" routerLink="/auth/forgot-password">
                    Esqueci minha senha
                  </a>
                </div>

                <p-password
                  styleClass="w-full"
                  inputStyleClass="w-full !rounded-2xl !border-surface-200 !bg-surface-50 px-4 py-3"
                  formControlName="password"
                  [toggleMask]="true"
                  [feedback]="false"
                  placeholder="Sua senha"
                  autocomplete="current-password"
                ></p-password>

                <div class="text-xs text-red-600" *ngIf="showError('password')">
                  Sua senha é obrigatória.
                </div>
              </div>

              <div class="flex items-center justify-between gap-3 rounded-2xl border border-surface-200 bg-surface-50 px-4 py-3">
                <div class="flex items-center gap-3">
                  <p-checkbox formControlName="remember" [binary]="true"></p-checkbox>
                  <span class="text-sm text-surface-600">Manter conectado</span>
                </div>
                <span class="text-xs uppercase tracking-[0.24em] text-surface-400">Seguro</span>
              </div>

              <button
                pButton
                type="submit"
                class="w-full !rounded-2xl !border-0 !bg-primary !py-3 !text-primary-contrast shadow-lg shadow-primary/25"
                label="Entrar"
                icon="pi pi-sign-in"
                [loading]="loading()"
              ></button>
            </form>

            <div class="mt-8 border-t border-surface-200 pt-6 text-center text-sm text-surface-500">
              Ainda não tem conta?
              <a class="font-medium text-primary hover:underline" routerLink="/auth/register">Criar agora</a>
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
export class LoginPage {
  private fb = inject(NonNullableFormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  loading = signal(false);
  formError = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  form = this.fb.group({
    email: this.fb.control('', [Validators.required, Validators.email]),
    password: this.fb.control('', [Validators.required]),
    remember: this.fb.control(true),
  });

  constructor() {
    const registered = this.route.snapshot.queryParamMap.get('registered');
    if (registered === '1') {
      this.successMessage.set('Conta criada com sucesso. Agora é só entrar.');
    }
  }

  showError(control: 'email' | 'password'): boolean {
    const c = this.form.get(control);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  async submit() {
    this.formError.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    try {
      const { email, password, remember } = this.form.getRawValue();
      await this.auth.loginWithEmail(email, password, remember);
      await this.router.navigateByUrl('/');
    } catch (e: any) {
      const errorCode = String(e?.code ?? '').toLowerCase();
      const errorMessage = String(e?.message ?? '').toLowerCase();
      console.log(errorCode)
      console.log(errorMessage)

      if (
        errorCode === 'email_not_confirmed' ||
        errorMessage.includes('email not confirmed') ||
        errorMessage.includes('signup not confirmed') ||
        errorMessage.includes('not confirmed')
      ) {
        this.formError.set('Seu e-mail ainda não foi validado. Confirme o e-mail de ativação antes de entrar.');
      } else if (
        errorMessage.includes('failed to fetch') ||
        errorMessage.includes('network') ||
        errorMessage.includes('fetch')
      ) {
        this.formError.set('Não foi possível conectar ao serviço de autenticação. Verifique sua conexão e a configuração do Supabase.');
      } else if (
        errorCode === 'invalid_credentials' ||
        errorMessage.includes('invalid login credentials') ||
        errorMessage.includes('invalid credentials')
      ) {
        this.formError.set('Email ou senha inválidos.');
      } else {
        this.formError.set('Não foi possível entrar agora. Tente novamente.');
      }
    } finally {
      this.loading.set(false);
    }
  }
}
