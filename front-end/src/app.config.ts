import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withEnabledBlockingInitialNavigation, withInMemoryScrolling } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { MessageService } from 'primeng/api';
import { appRoutes } from './app.routes';
import { authInterceptor } from './app/core/auth/auth.interceptor';
import { APP_THEME_PRESETS, DEFAULT_THEME_CONFIG } from './app/core/config/theme.config';
import { errorInterceptor } from './app/core/http/error.interceptor';
import { loadingInterceptor } from './app/core/http/loading.interceptor';

export const appConfig: ApplicationConfig = {
    providers: [
        provideHttpClient(withFetch(), withInterceptors([authInterceptor, loadingInterceptor, errorInterceptor])),
        provideRouter(appRoutes, withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
         withEnabledBlockingInitialNavigation()),
        provideZonelessChangeDetection(),
        MessageService,
        providePrimeNG({ theme: { preset: APP_THEME_PRESETS[DEFAULT_THEME_CONFIG.preset], options: { darkModeSelector: '.app-dark' } } })
    ]
};
