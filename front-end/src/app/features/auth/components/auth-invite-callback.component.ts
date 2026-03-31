import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { PasswordModule } from 'primeng/password';
import { AuthService } from '@/app/core/auth/auth.service';
import { AuthUserContextService } from '@/app/core/auth/auth-user-context.service';
import { supabase } from '@/app/core/supabase/supabase.client';

@Component({
    imports: [CommonModule, ReactiveFormsModule, PasswordModule, ButtonModule],
    standalone: true,
    selector: 'app-auth-invite-callback',
    template: `
    <div class="min-h-screen flex items-center justify-center px-4">
      <div class="w-full max-w-lg text-left space-y-4">
        <ng-container *ngIf="!inviteInvalid(); else invalidInviteTpl">
          <div class="text-lg font-semibold">Para finalizar o acesso, defina sua senha.</div>
          <div class="text-sm text-surface-600 dark:text-surface-300">Depois disso, voce podera entrar normalmente com email e senha.</div>
          <div class="card space-y-4">
            <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
              <div>
                <label class="text-sm font-medium text-color">Senha</label>
                <p-password styleClass="w-full mt-1" inputStyleClass="w-full" [toggleMask]="true" formControlName="password" [feedback]="false" placeholder="Crie uma senha" autocomplete="new-password" />
                <div class="text-xs text-red-600 mt-1" *ngIf="showError('password')">A senha deve ter no minimo 8 caracteres.</div>
              </div>

              <div>
                <label class="text-sm font-medium text-color">Confirmar senha</label>
                <p-password styleClass="w-full mt-1" inputStyleClass="w-full" [toggleMask]="true" formControlName="confirmPassword" [feedback]="false" placeholder="Repita a senha" autocomplete="new-password" />
                <div class="text-xs text-red-600 mt-1" *ngIf="showError('confirmPassword')">A confirmacao de senha e obrigatoria.</div>
                <div class="text-xs text-red-600 mt-1" *ngIf="form.hasError('passwordMismatch') && (form.touched || form.dirty)">As senhas nao conferem.</div>
              </div>

              @if (formError()) {
                <div class="text-sm text-red-600">{{ formError() }}</div>
              }

              <div class="flex justify-center">
                <button pButton type="submit" class="w-full !rounded-xl !border-0 !bg-primary !text-primary-contrast" label="Finalizar cadastro" icon="pi pi-check"></button>
              </div>
            </form>
          </div>
        </ng-container>

        <ng-template #invalidInviteTpl>
          <div class="card space-y-4 p-6 text-center">
            <div class="text-lg font-semibold text-surface-900 dark:text-surface-0">Convite indisponivel</div>
            <div class="text-sm text-surface-600 dark:text-surface-300">{{ inviteMessage() }}</div>
            <div class="text-sm text-surface-600 dark:text-surface-300">Peca um novo convite ao administrador e use o link mais recente que voce receber.</div>
            <div class="flex justify-center">
              <button pButton type="button" class="!rounded-xl !border-0 !bg-primary !text-primary-contrast" label="Ir para login" icon="pi pi-sign-in" (click)="goToLogin()"></button>
            </div>
          </div>
        </ng-template>
      </div>
    </div>
  `,
})
export class AuthInviteCallbackComponent implements OnInit {
    private readonly fb = inject(NonNullableFormBuilder);
    private readonly router = inject(Router);
    private readonly authUserContext = inject(AuthUserContextService);
    private readonly authService = inject(AuthService);

    formError = signal<string | null>(null);
    inviteInvalid = signal(false);
    inviteMessage = signal('Este link de convite ja foi utilizado, expirou ou nao e mais valido.');

    form = this.fb.group(
        {
            password: this.fb.control('', [Validators.required, Validators.minLength(8)]),
            confirmPassword: this.fb.control('', [Validators.required, Validators.minLength(8)]),
        },
        { validators: [passwordMatchValidator] }
    );

    async ngOnInit() {
        try {
            const hash = window.location.hash ?? '';
            if (hash.includes('access_token=')) {
                this.authService.startInviteFlow();
                const params = new URLSearchParams(hash.slice(1));
                const accessToken = params.get('access_token');
                const refreshToken = params.get('refresh_token');

                if (!accessToken || !refreshToken) {
                    throw new Error('Tokens ausentes no link.');
                }

                const { error } = await supabase.auth.setSession({
                    access_token: accessToken,
                    refresh_token: refreshToken
                });

                if (error) {
                    throw error;
                }

                window.history.replaceState({}, document.title, window.location.pathname);
            }

            const url = new URL(window.location.href);
            const code = url.searchParams.get('code');
            if (code) {
                this.authService.startInviteFlow();

                const { error } = await supabase.auth.exchangeCodeForSession(code);
                if (error) {
                    throw error;
                }

                url.searchParams.delete('code');
                window.history.replaceState({}, document.title, url.pathname);
            }

            const session = await this.authService.refreshSessionFromProvider();

            if (!session?.access_token) {
                throw new Error('Sessao nao encontrada. Tente novamente com um novo convite.');
            }
        } catch (error) {
            console.error('Falha ao validar convite', error);
            await supabase.auth.signOut();
            this.authService.clearInvitePending();
            this.inviteInvalid.set(true);
        }
    }

    showError(control: keyof typeof this.form.controls): boolean {
        const field = this.form.get(control as string);
        return !!field && field.invalid && (field.touched || field.dirty);
    }

    async submit() {
        this.formError.set(null);

        if (this.inviteInvalid()) {
            return;
        }

        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        try {
          const { error } = await supabase.auth.updateUser({
            password: this.form.getRawValue().password,
          });

          if (error) {
            throw error;
          }

          this.authService.clearInvitePending();
          await this.authService.refreshSessionFromProvider();
          await this.authUserContext.hydrateRole();
          await this.router.navigate(['']);
        } catch (error: any) {
          this.formError.set(error?.message ?? 'Nao foi possivel concluir o convite.');
        }
    }

    goToLogin(): void {
        this.router.navigate(['/auth/login']);
    }
}

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirm = control.get('confirmPassword')?.value;

    if (!password || !confirm) {
        return null;
    }

    return password === confirm ? null : { passwordMismatch: true };
}
