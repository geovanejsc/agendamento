import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { supabase } from '@/app/core/supabase/supabase.client';
import { AuthUserContextService } from '@/app/core/auth/auth-user-context.service';

@Component({
  standalone: true,
  selector: 'app-auth-callback',
  template: `
    <div class="min-h-screen flex items-center justify-center">
      <div class="text-center space-y-2">
        <div class="text-lg font-semibold">Finalizando login...</div>
        <div class="text-sm text-surface-600 dark:text-surface-300">{{message}}</div>
      </div>
    </div>
  `,
})
export class AuthCallbackComponent {
  private readonly router = inject(Router);
  private readonly authUserContext = inject(AuthUserContextService);

  message = 'Aguarde um instante.';

  async ngOnInit() {
    try {
      const hash = window.location.hash ?? '';
      if (hash.includes('access_token=')) {
        const p = new URLSearchParams(hash.slice(1));
        const access_token = p.get('access_token');
        const refresh_token = p.get('refresh_token');

        if (!access_token || !refresh_token) throw new Error('Tokens ausentes no link.');

        await supabase.auth.setSession({ access_token, refresh_token });

        window.history.replaceState({}, document.title, window.location.pathname);
      }

      const url = new URL(window.location.href);
      const code = url.searchParams.get('code');
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) throw error;
        url.searchParams.delete('code');
        window.history.replaceState({}, document.title, url.pathname);
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error('Sessão não encontrada. Tente logar novamente.');

      this.message = 'Validando acesso...';
      await this.authUserContext.hydrateRole();

      this.message = 'Redirecionando...';
      await this.router.navigateByUrl('');
    } catch (e: any) {
      this.message = e?.message ?? 'Falha no callback.';
    }
  }
}
