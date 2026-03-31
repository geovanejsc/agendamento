import { Component, inject } from "@angular/core";
import { Router } from "@angular/router";
import { AuthUserContextService } from "@/app/core/auth/auth-user-context.service";
import { supabase } from "@/app/core/supabase/supabase.client";

@Component({
  standalone: true,
  selector: 'app-auth-magic-link-callback',
  template: `
    <div class="min-h-screen flex items-center justify-center">
      <div class="text-center space-y-3 max-w-md px-4">
        <div class="text-lg font-semibold">{{ title }}</div>
        <div class="text-sm text-surface-600 dark:text-surface-300">{{message}}</div>
        @if (showBackToLogin) {
          <button
            type="button"
            class="px-4 py-2 rounded-lg bg-primary text-primary-contrast"
            (click)="goToLogin()"
          >
            Voltar para o login
          </button>
        }
      </div>
    </div>
  `,
})
export class AuthMagicLinkCallbackComponent {
  private readonly router = inject(Router);
  private readonly authUserContext = inject(AuthUserContextService);

  title = 'Finalizando login...';
  message = 'Aguarde um instante.';
  showBackToLogin = false;

  async ngOnInit() {
    try {
      const callbackError = this.readCallbackError();
      if (callbackError) {
        throw new Error(callbackError);
      }

      const hash = window.location.hash ?? '';
      const url = new URL(window.location.href);
      const code = url.searchParams.get('code');
      const hasTokenInHash = hash.includes('access_token=');

      if (!hasTokenInHash && !code) {
        throw new Error('Este link de acesso e invalido ou ja expirou. Solicite um novo link para entrar.');
      }

      if (hash.includes('access_token=')) {
        const p = new URLSearchParams(hash.slice(1));
        const access_token = p.get('access_token');
        const refresh_token = p.get('refresh_token');

        if (!access_token || !refresh_token) {
          throw new Error('Tokens ausentes no link.');
        }

        await supabase.auth.setSession({ access_token, refresh_token });
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          throw new Error(this.mapMagicLinkError(error.message));
        }

        url.searchParams.delete('code');
        window.history.replaceState({}, document.title, url.pathname);
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('Sessao nao encontrada. Tente entrar novamente.');
      }

      this.message = 'Validando acesso...';
      await this.authUserContext.hydrateRole();

      this.message = 'Redirecionando...';
      await this.router.navigateByUrl('');
    } catch (e: any) {
      this.title = 'Não foi possível entrar';
      this.message = this.mapMagicLinkError(e?.message);
      this.showBackToLogin = true;
    }
  }

  async goToLogin() {
    await this.router.navigate(['/auth/login']);
  }

  private readCallbackError(): string | null {
    const url = new URL(window.location.href);
    const hashParams = new URLSearchParams((window.location.hash ?? '').replace(/^#/, ''));

    const rawError =
      url.searchParams.get('error_description') ??
      url.searchParams.get('error') ??
      hashParams.get('error_description') ??
      hashParams.get('error');

    return rawError ? this.mapMagicLinkError(rawError) : null;
  }

  private mapMagicLinkError(message?: string | null): string {
    const normalized = (message ?? '').toLowerCase();

    if (!normalized) {
      return 'Falha ao validar o link de acesso. Solicite um novo link e tente novamente.';
    }

    if (
      normalized.includes('expired') ||
      normalized.includes('otp_expired') ||
      normalized.includes('token has expired')
    ) {
      return 'Este link de acesso expirou. Solicite um novo link para entrar.';
    }

    if (
      normalized.includes('invalid') ||
      normalized.includes('otp') ||
      normalized.includes('token') ||
      normalized.includes('code verifier') ||
      normalized.includes('already been used')
    ) {
      return 'Este link de acesso e invalido ou ja foi utilizado. Solicite um novo link para entrar.';
    }

    if (normalized.includes('sessao nao encontrada')) {
      return 'Nao foi possivel criar a sua sessao com este link. Solicite um novo acesso.';
    }

    return message ?? 'Falha ao validar o link de acesso. Solicite um novo link e tente novamente.';
  }
}
