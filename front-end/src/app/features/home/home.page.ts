import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';

@Component({
  standalone: true,
  imports: [CommonModule, CardModule, TagModule],
  template: `
    <div class="space-y-6">
      <div class="flex items-start justify-between gap-4">
        <div>
          <div class="text-2xl font-semibold">Dashboard</div>
          <div class="opacity-70 mt-1">
            Base frontend Angular 21 + PrimeNG 21 pronta para crescer em cima do back-end-api.
          </div>
        </div>

        <p-tag value="Sakai Base" severity="contrast"></p-tag>
      </div>

      <div class="grid gap-4 md:grid-cols-3">
        <p-card styleClass="rounded-2xl">
          <div class="font-semibold">Tema dinamico</div>
          <div class="mt-2 text-sm opacity-70">Preset, cor primaria, surface e dark mode configuraveis em runtime.</div>
        </p-card>

        <p-card styleClass="rounded-2xl">
          <div class="font-semibold">Infra reutilizavel</div>
          <div class="mt-2 text-sm opacity-70">Guards, interceptors, contexto de sessao, API client e runtime env preservados.</div>
        </p-card>

        <p-card styleClass="rounded-2xl">
          <div class="font-semibold">Backend conectado</div>
          <div class="mt-2 text-sm opacity-70">Usuarios, tenant e assinatura prontos para integrar com o backend NestJS atual.</div>
        </p-card>
      </div>

      <p-card styleClass="rounded-2xl">
        <div class="font-semibold">Proximos blocos naturais</div>
        <ul class="mt-4 space-y-2 text-sm opacity-80">
          <li>Fechar contexto real de role vindo do backend para reativar as regras finas de acesso no menu.</li>
          <li>Conectar checkout/setup intent do Stripe no fluxo de assinatura.</li>
          <li>Adicionar os modulos operacionais que vao usar a base multi-tenant.</li>
        </ul>
      </p-card>
    </div>
  `,
})
export class HomePage {}
