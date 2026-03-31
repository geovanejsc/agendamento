import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AccessRuleLike } from '@/app/core/auth/access.types';
import { AccessService } from '@/app/core/auth/access.service';
import { filterMenuByAccess } from '@/app/core/auth/menu-access.util';
import { APP_ROLES } from '@/app/core/auth/role';

type AppMenuItem = MenuItem & AccessRuleLike;

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <ul class="layout-menu">
      @for (section of visibleModel(); track section.label) {
        @if (!section.separator) {
          <li class="layout-root-menuitem">
            <div class="layout-menuitem-root-text">{{ section.label }}</div>

            @if (section.items?.length) {
              <ul class="layout-root-submenulist">
                @for (item of section.items; track item.label) {
                  <li>
                    <a
                      [routerLink]="item.routerLink"
                      routerLinkActive="active-route"
                      [routerLinkActiveOptions]="{ exact: true }"
                    >
                      <i [ngClass]="item.icon" class="layout-menuitem-icon"></i>
                      <span class="layout-menuitem-text">{{ item.label }}</span>
                    </a>
                  </li>
                }
              </ul>
            }
          </li>
        } @else {
          <li class="menu-separator"></li>
        }
      }
    </ul>
  `,
})
export class AppMenu {
  private readonly access = inject(AccessService);

  private readonly model: AppMenuItem[] = [
    {
      label: 'Visao Geral',
      items: [{ label: 'Dashboard', icon: 'pi pi-fw pi-home', routerLink: ['/'] }],
    },
    {
      label: 'Operacao',
      items: [
        {
          label: 'Agenda',
          icon: 'pi pi-clock',
          routerLink: ['/agenda'],
          access: { only: [APP_ROLES.OWNER, APP_ROLES.ADMIN] },
        },
        {
          label: 'Servicos',
          icon: 'pi pi-briefcase',
          routerLink: ['/services'],
          access: { only: [APP_ROLES.OWNER, APP_ROLES.ADMIN] },
        },
        {
          label: 'Profissionais',
          icon: 'pi pi-id-card',
          routerLink: ['/professionals'],
          access: { only: [APP_ROLES.OWNER, APP_ROLES.ADMIN] },
        },
        {
          label: 'Clientes',
          icon: 'pi pi-users',
          routerLink: ['/customers'],
          access: { only: [APP_ROLES.OWNER, APP_ROLES.ADMIN] },
        },
        {
          label: 'Agendamentos',
          icon: 'pi pi-calendar',
          routerLink: ['/appointments'],
          access: { only: [APP_ROLES.OWNER, APP_ROLES.ADMIN] },
        },
        {
          label: 'Bloqueios',
          icon: 'pi pi-ban',
          routerLink: ['/schedule-blocks'],
          access: { only: [APP_ROLES.OWNER, APP_ROLES.ADMIN] },
        },
        {
          label: 'Usuarios',
          icon: 'pi pi-user-edit',
          routerLink: ['/users'],
          access: { only: [APP_ROLES.OWNER, APP_ROLES.ADMIN] },
        },
        {
          label: 'Assinatura',
          icon: 'pi pi-credit-card',
          routerLink: ['/subscriptions'],
          access: { only: [APP_ROLES.OWNER] },
        },
      ],
    },
    {
      label: 'Conta',
      items: [{ label: 'Meu Perfil', icon: 'pi pi-fw pi-user', routerLink: ['/profile'] }],
    },
  ];

  visibleModel = computed(() => {
    this.access.currentRole();
    return filterMenuByAccess(this.model, this.access);
  });
}
