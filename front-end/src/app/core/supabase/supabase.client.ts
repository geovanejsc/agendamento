import { environment } from '@/app/environments/environment';
import { createClient } from '@supabase/supabase-js';

const REMEMBER_SESSION_KEY = 'mini-core.auth.remember-session';

function canUseBrowserStorage() {
  return typeof window !== 'undefined' && !!window.localStorage && !!window.sessionStorage;
}

function shouldRememberSession() {
  if (!canUseBrowserStorage()) return true;
  return window.localStorage.getItem(REMEMBER_SESSION_KEY) !== 'false';
}

function getStorageForWrite() {
  if (!canUseBrowserStorage()) return undefined;
  return shouldRememberSession() ? window.localStorage : window.sessionStorage;
}

function getStorageForRead(key: string) {
  if (!canUseBrowserStorage()) return undefined;

  if (window.sessionStorage.getItem(key) !== null) {
    return window.sessionStorage;
  }

  if (window.localStorage.getItem(key) !== null) {
    return window.localStorage;
  }

  return getStorageForWrite();
}

const authStorage = {
  getItem(key: string) {
    return getStorageForRead(key)?.getItem(key) ?? null;
  },
  setItem(key: string, value: string) {
    const target = getStorageForWrite();
    if (!target) return;

    target.setItem(key, value);

    const other = target === window.localStorage ? window.sessionStorage : window.localStorage;
    other.removeItem(key);
  },
  removeItem(key: string) {
    if (!canUseBrowserStorage()) return;
    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  },
};

export function setRememberSession(remember: boolean) {
  if (!canUseBrowserStorage()) return;
  window.localStorage.setItem(REMEMBER_SESSION_KEY, String(remember));
}

export const supabase = createClient(
  environment.supabaseUrl,
  environment.supabaseAnonKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storage: authStorage,
    },
  }
);
