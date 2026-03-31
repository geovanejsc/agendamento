import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { authGuard } from './app/core/auth/auth.guard';
import { accessGuard } from './app/core/auth/access.guard';
import { APP_ROLES } from './app/core/auth/role';
import { HomePage } from './app/features/home/home.page';
import { ProfilePage } from './app/features/profile/profile.page';

export const appRoutes: Routes = [
  {
    path: '',
    component: AppLayout,
    canActivate: [authGuard],
    children: [
      { path: '', component: HomePage },
      { path: 'profile', component: ProfilePage },
      {
        path: 'agenda',
        canActivate: [accessGuard],
        data: { access: { only: [APP_ROLES.OWNER, APP_ROLES.ADMIN] } },
        loadChildren: () => import('@/app/features/agenda/agenda.routes').then((m) => m.AGENDA_ROUTES)
      },
      {
        path: 'users',
        canActivate: [accessGuard],
        data: { access: { only: [APP_ROLES.OWNER, APP_ROLES.ADMIN] } },
        loadChildren: () => import('@/app/features/users/users.routes').then((m) => m.USERS_ROUTES)
      },
      {
        path: 'services',
        canActivate: [accessGuard],
        data: { access: { only: [APP_ROLES.OWNER, APP_ROLES.ADMIN] } },
        loadChildren: () => import('@/app/features/services/services.routes').then((m) => m.SERVICES_ROUTES)
      },
      {
        path: 'professionals',
        canActivate: [accessGuard],
        data: { access: { only: [APP_ROLES.OWNER, APP_ROLES.ADMIN] } },
        loadChildren: () => import('@/app/features/professionals/professionals.routes').then((m) => m.PROFESSIONALS_ROUTES)
      },
      {
        path: 'customers',
        canActivate: [accessGuard],
        data: { access: { only: [APP_ROLES.OWNER, APP_ROLES.ADMIN] } },
        loadChildren: () => import('@/app/features/customers/customers.routes').then((m) => m.CUSTOMERS_ROUTES)
      },
      {
        path: 'appointments',
        canActivate: [accessGuard],
        data: { access: { only: [APP_ROLES.OWNER, APP_ROLES.ADMIN] } },
        loadChildren: () => import('@/app/features/appointments/appointments.routes').then((m) => m.APPOINTMENTS_ROUTES)
      },
      {
        path: 'schedule-blocks',
        canActivate: [accessGuard],
        data: { access: { only: [APP_ROLES.OWNER, APP_ROLES.ADMIN] } },
        loadChildren: () => import('@/app/features/schedule-blocks/schedule-blocks.routes').then((m) => m.SCHEDULE_BLOCKS_ROUTES)
      },
      {
        path: 'subscriptions',
        canActivate: [accessGuard],
        data: { access: { only: [APP_ROLES.OWNER] } },
        loadChildren: () => import('@/app/features/subscriptions/subscriptions.routes').then((m) => m.SUBSCRIPTIONS_ROUTES)
      }
    ]
  },
  {
    path: 'auth',
    loadChildren: () => import('./app/features/auth/auth.routes')
  },
  { path: 'forbidden', redirectTo: '/' },
  { path: 'notfound', redirectTo: '/' },
  { path: '**', redirectTo: '/' }
];
