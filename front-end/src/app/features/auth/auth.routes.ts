import { Routes } from '@angular/router';


export default [
  {
    path: 'login',
    loadComponent: () => import('./login.page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () => import('./register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./forgot-password.page').then((m) => m.ForgotPasswordPage),
  },
  { path: 'email/callback',  loadComponent: () => import('./components/auth-callback.component').then((m) => m.AuthCallbackComponent) },
  { path: 'email/invite',  loadComponent: () => import('./components/auth-invite-callback.component').then((m) => m.AuthInviteCallbackComponent) },
  { path: 'email/magic-link',  loadComponent: () => import('./components/auth-magic-link.component').then((m) => m.AuthMagicLinkCallbackComponent) },

  { path: '', pathMatch: 'full', redirectTo: 'login' },
] as Routes;