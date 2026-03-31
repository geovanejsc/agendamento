import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { applyTheme } from './app/core/config/theme.runtime';
import { LoadingService } from './app/core/http/loading.service';
import { LayoutService } from './app/layout/service/layout.service';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [CommonModule, RouterModule, ToastModule, ProgressSpinnerModule],
    template: `
        <p-toast position="top-right"/>

        @if (isLoading()) {
            <div class="global-loading-bar"></div>
            <div class="global-loading-overlay" aria-live="polite" aria-busy="true">
                <div class="global-loading-inline">
                    <p-progressSpinner styleClass="global-loading-spinner" strokeWidth="5" animationDuration="0.8s"></p-progressSpinner>
                    <div class="global-loading-title">Carregando</div>
                </div>
            </div>
        }

        <router-outlet></router-outlet>
    `,
    styles: [`
        .global-loading-bar {
            position: fixed;
            inset: 0 0 auto 0;
            height: 3px;
            z-index: 2100;
            background: linear-gradient(90deg, #6366f1 0%, #22c55e 100%);
            background-size: 180% 100%;
            animation: loading-bar-slide 1.2s linear infinite;
        }

        .global-loading-overlay {
            position: fixed;
            inset: 0;
            z-index: 2090;
            display: grid;
            place-items: center;
            background: rgba(248, 250, 252, 0.38);
            backdrop-filter: blur(4px);
        }

        .global-loading-inline {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 0.75rem;
        }

        .global-loading-spinner {
            width: 2.5rem !important;
            height: 2.5rem !important;
        }

        .global-loading-title {
            font-size: 0.95rem;
            font-weight: 600;
            color: #0f172a;
            line-height: 1.2;
            letter-spacing: 0.01em;
        }

        :host-context(.app-dark) .global-loading-overlay {
            background: rgba(2, 6, 23, 0.42);
        }

        :host-context(.app-dark) .global-loading-title {
            color: #e2e8f0;
        }

        @keyframes loading-bar-slide {
            0% { background-position: 200% 0; }
            100% { background-position: 0 0; }
        }
    `]
})
export class AppComponent {
    private readonly layoutService = inject(LayoutService);
    private readonly loadingService = inject(LoadingService);

    readonly isLoading = computed(() => this.loadingService.isLoading());

    ngOnInit(): void {
        const config = this.layoutService.layoutConfig();
        applyTheme(config.preset, config.primary, config.surface);
        this.layoutService.toggleDarkMode(config);
    }
}
