import { Injectable, inject, signal } from '@angular/core';
import type { Session } from '@supabase/supabase-js';
import { Router } from '@angular/router';
import { setRememberSession, supabase } from '@/app/core/supabase/supabase.client';
import { AuthUserContextService } from './auth-user-context.service';

const INVITE_PENDING_KEY = 'mini-core.auth.invite-pending';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private router = inject(Router);
  private authUserContext = inject(AuthUserContextService);
  private syncingToken: string | null = null;
  private syncedToken: string | null = null;
  private syncPromise: Promise<void> | null = null;

  session = signal<Session | null>(null);
  ready = signal(false);

  constructor() {
    this.init();
  }

  private async init() {
    const { data } = await supabase.auth.getSession();
    this.session.set(data.session ?? null);
    await this.syncUserContext(data.session ?? null);

    supabase.auth.onAuthStateChange(async (event, session) => {
      this.session.set(session ?? null);

      if (event === 'SIGNED_OUT') {
        this.syncingToken = null;
        this.syncedToken = null;
        this.syncPromise = null;
        this.authUserContext.clear();
        return;
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        await this.syncUserContext(session ?? null);
      }
    });

    this.ready.set(true);
  }

  isAuthenticated(): boolean {
    return !!this.session()?.access_token && !this.isInvitePending();
  }

  async refreshSessionFromProvider(): Promise<Session | null> {
    const { data } = await supabase.auth.getSession();
    const session = data.session ?? null;
    this.session.set(session);

    if (!this.isInvitePending()) {
      await this.syncUserContext(session);
    }

    return session;
  }

  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;

    this.session.set(null);
    this.syncingToken = null;
    this.syncedToken = null;
    this.syncPromise = null;
    this.clearInvitePending();
    this.authUserContext.clear();
    await this.router.navigate(['/auth/login']);
  }

  async loginWithEmail(email: string, password: string, remember = true) {
    this.clearInvitePending();
    setRememberSession(remember);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      throw this.normalizeLoginError(error);
    }
    this.session.set(data.session ?? null);
    await this.syncUserContext(data.session ?? null);
  }

  async registerWithEmail(email: string, password: string) {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
  }

  startInviteFlow() {
    if (typeof window === 'undefined') return;
    window.sessionStorage.setItem(INVITE_PENDING_KEY, 'true');
    setRememberSession(false);
  }

  clearInvitePending() {
    if (typeof window === 'undefined') return;
    window.sessionStorage.removeItem(INVITE_PENDING_KEY);
  }

  private isInvitePending() {
    if (typeof window === 'undefined') return false;
    return window.sessionStorage.getItem(INVITE_PENDING_KEY) === 'true';
  }

  private async syncUserContext(session: Session | null) {
    if (!session?.access_token) {
      this.syncingToken = null;
      this.syncedToken = null;
      this.syncPromise = null;
      this.authUserContext.clear();
      return;
    }

    if (this.isInvitePending()) {
      this.authUserContext.clear();
      return;
    }

    const token = session.access_token;
    if (this.syncedToken === token) {
      return;
    }

    if (this.syncingToken === token && this.syncPromise) {
      return this.syncPromise;
    }

    this.syncingToken = token;
    this.syncPromise = (async () => {
      try {
        await this.authUserContext.validAccess();
        this.syncedToken = token;
      } catch {
        this.syncedToken = null;
        this.authUserContext.clear();
      } finally {
        this.syncingToken = null;
        this.syncPromise = null;
      }
    })();

    return this.syncPromise;
  }

  private normalizeLoginError(error: any) {
    const message = String(error?.message ?? '').toLowerCase();
    const code = String(error?.code ?? '').toLowerCase();

    if (
      code === 'email_not_confirmed' ||
      code === 'signup_not_confirmed' ||
      message.includes('email not confirmed') ||
      message.includes('email_not_confirmed') ||
      message.includes('signup not confirmed') ||
      message.includes('not confirmed')
    ) {
      return Object.assign(new Error(error?.message ?? 'Email not confirmed'), error, {
        code: 'email_not_confirmed',
      });
    }

    if (
      code === 'invalid_credentials' ||
      message.includes('invalid login credentials') ||
      message.includes('invalid credentials')
    ) {
      return Object.assign(new Error(error?.message ?? 'Invalid credentials'), error, {
        code: 'invalid_credentials',
      });
    }

    return error;
  }
}
