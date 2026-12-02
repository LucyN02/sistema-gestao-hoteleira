import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NotificationService } from './services/notification.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen bg-slate-50 flex text-slate-800">
      <!-- Sidebar -->
      <aside class="w-64 bg-emerald-950 text-white flex flex-col justify-between shrink-0">
        <div>
          <div class="p-6 border-b border-emerald-900 flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center font-bold">H</div>
            <div>
              <h1 class="font-semibold text-sm">Hotel Gestão</h1>
              <span class="text-xs text-emerald-400">Spring Boot + Angular</span>
            </div>
          </div>

          <nav class="p-4 space-y-1">
            <a routerLink="/hospedes" routerLinkActive="bg-emerald-800 text-white"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-emerald-300 hover:bg-emerald-900/50 transition">
              <span>Hóspedes</span>
            </a>
            <a routerLink="/quartos" routerLinkActive="bg-emerald-800 text-white"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-emerald-300 hover:bg-emerald-900/50 transition">
              <span>Quartos & Vagas</span>
            </a>
            <a routerLink="/reservas" routerLinkActive="bg-emerald-800 text-white"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-emerald-300 hover:bg-emerald-900/50 transition">
              <span>Reservas & Check-in</span>
            </a>
            <a routerLink="/faturas" routerLinkActive="bg-emerald-800 text-white"
               class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-emerald-300 hover:bg-emerald-900/50 transition">
              <span>Faturas & Caixa</span>
            </a>
          </nav>
        </div>

        <div class="p-4 border-t border-emerald-900 text-xs text-emerald-300">
          <span>Backend: H2 / PostgreSQL</span>
        </div>
      </aside>

      <!-- Main -->
      <div class="flex-1 flex flex-col overflow-y-auto">
        <header class="h-16 bg-white border-b px-8 flex items-center justify-between sticky top-0 z-10">
          <span class="text-sm font-semibold text-slate-700">Sistema de Gestão Hoteleira</span>
          <span class="text-xs text-slate-400">API REST: localhost:8080</span>
        </header>

        @if (notify.alert(); as al) {
          <div class="mx-8 mt-6 p-4 rounded-xl flex items-center gap-3 border text-sm font-medium"
               [ngClass]="al.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'">
            <span>{{ al.text }}</span>
          </div>
        }

        <main class="p-8">
          <router-outlet />
        </main>
      </div>
    </div>
  `
})
export class AppComponent {
  notify = inject(NotificationService);
}
