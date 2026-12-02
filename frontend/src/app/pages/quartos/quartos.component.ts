import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HotelApiService } from '../../services/hotel-api.service';
import { NotificationService } from '../../services/notification.service';
import { Quarto, StatusQuarto } from '../../models/hotel.models';

@Component({
  selector: 'app-quartos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold text-slate-900">Quartos & Disponibilidade</h2>
          <p class="text-sm text-slate-500">Consulta por período e gestão de status operacional (RF002 / RF006).</p>
        </div>
        <button (click)="showModal = true" class="bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2.5 rounded-lg text-sm font-medium shadow">
          + Novo quarto
        </button>
      </div>

      <form (ngSubmit)="consultarDisponibilidade()" class="bg-white p-4 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label class="block text-xs font-medium text-slate-600 mb-1">Data Entrada</label>
          <input type="date" [(ngModel)]="filtroEntrada" name="entrada" class="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-600 mb-1">Data Saída</label>
          <input type="date" [(ngModel)]="filtroSaida" name="saida" class="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-600 mb-1">Hóspedes (Mín.)</label>
          <input type="number" min="1" [(ngModel)]="filtroCap" name="cap" class="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
        <div class="flex gap-2">
          <button type="submit" class="flex-1 bg-emerald-800 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-emerald-900">
            Verificar Vagas
          </button>
          <button type="button" (click)="limparFiltros()" class="px-3 py-2 border rounded-lg text-xs">Todos</button>
        </div>
      </form>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        @for (q of quartos; track q.idQuarto) {
          <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-3">
                <span class="text-lg font-bold text-slate-900">Quarto {{ q.numero }}</span>
                <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold border"
                      [ngClass]="{
                        'bg-emerald-100 text-emerald-800 border-emerald-200': q.status === 'DISPONIVEL',
                        'bg-rose-100 text-rose-800 border-rose-200': q.status === 'OCUPADO',
                        'bg-amber-100 text-amber-800 border-amber-200': q.status === 'LIMPEZA',
                        'bg-slate-200 text-slate-800 border-slate-300': q.status === 'MANUTENCAO'
                      }">
                  {{ q.status }}
                </span>
              </div>
              <p class="text-sm font-medium text-slate-700">{{ q.tipo }}</p>
              <p class="text-xs text-slate-500 mt-1">Capacidade: até {{ q.capacidade }} hóspedes</p>
              <p class="text-base font-bold text-emerald-800 mt-3">
                R$ {{ q.valorDiaria | number:'1.2-2' }} <span class="text-xs font-normal text-slate-400">/ diária</span>
              </p>
            </div>

            <div class="mt-5 pt-3 border-t flex items-center justify-between gap-1">
              <span class="text-[11px] text-slate-400">Status:</span>
              <select [ngModel]="q.status" (ngModelChange)="mudarStatus(q.idQuarto!, $event)"
                      class="text-xs border rounded px-2 py-1 bg-slate-50">
                <option value="DISPONIVEL">Disponível</option>
                <option value="OCUPADO">Ocupado</option>
                <option value="LIMPEZA">Limpeza</option>
                <option value="MANUTENCAO">Manutenção</option>
              </select>
            </div>
          </div>
        }
      </div>

      @if (showModal) {
        <div class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form (ngSubmit)="criarQuarto()" class="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 class="text-lg font-bold">Cadastrar Quarto</h3>
            <div>
              <label class="block text-xs font-medium mb-1">Número *</label>
              <input required type="text" [(ngModel)]="novoQuarto.numero" name="numero" class="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div>
              <label class="block text-xs font-medium mb-1">Tipo *</label>
              <select [(ngModel)]="novoQuarto.tipo" name="tipo" class="w-full px-3 py-2 border rounded-lg text-sm bg-white">
                <option value="Standard">Standard</option>
                <option value="Deluxe">Deluxe</option>
                <option value="Suite">Suíte</option>
                <option value="Master">Master</option>
              </select>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-medium mb-1">Capacidade *</label>
                <input required type="number" min="1" [(ngModel)]="novoQuarto.capacidade" name="capacidade" class="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label class="block text-xs font-medium mb-1">Valor Diária (R$) *</label>
                <input required type="number" step="0.01" min="1" [(ngModel)]="novoQuarto.valorDiaria" name="valorDiaria" class="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
            </div>
            <div class="flex justify-end gap-2 pt-3">
              <button type="button" (click)="showModal = false" class="px-4 py-2 border rounded-lg text-sm">Cancelar</button>
              <button type="submit" class="px-5 py-2 bg-emerald-800 text-white rounded-lg text-sm font-medium">Salvar</button>
            </div>
          </form>
        </div>
      }
    </div>
  `
})
export class QuartosComponent implements OnInit {
  private api = inject(HotelApiService);
  private notify = inject(NotificationService);

  quartos: Quarto[] = [];
  filtroEntrada = '';
  filtroSaida = '';
  filtroCap = 1;
  showModal = false;
  novoQuarto: Quarto = { numero: '', tipo: 'Standard', capacidade: 2, valorDiaria: 200, status: 'DISPONIVEL' };

  ngOnInit() { this.carregar(); }

  carregar() {
    this.api.listarQuartos().subscribe({
      next: (data) => (this.quartos = data),
      error: (err) => this.notify.handleError(err)
    });
  }

  consultarDisponibilidade() {
    if (!this.filtroEntrada || !this.filtroSaida) return this.carregar();
    this.api.buscarDisponiveis(this.filtroEntrada, this.filtroSaida, this.filtroCap).subscribe({
      next: (data) => {
        this.quartos = data;
        this.notify.show('success', `${data.length} quarto(s) disponível(is) para o período.`);
      },
      error: (err) => this.notify.handleError(err)
    });
  }

  limparFiltros() {
    this.filtroEntrada = '';
    this.filtroSaida = '';
    this.carregar();
  }

  criarQuarto() {
    this.api.criarQuarto(this.novoQuarto).subscribe({
      next: () => {
        this.notify.show('success', 'Quarto cadastrado com sucesso!');
        this.showModal = false;
        this.novoQuarto = { numero: '', tipo: 'Standard', capacidade: 2, valorDiaria: 200, status: 'DISPONIVEL' };
        this.carregar();
      },
      error: (err) => this.notify.handleError(err)
    });
  }

  mudarStatus(id: number, status: StatusQuarto) {
    this.api.atualizarStatusQuarto(id, status).subscribe({
      next: () => {
        this.notify.show('success', `Status atualizado para ${status}.`);
        this.carregar();
      },
      error: (err) => this.notify.handleError(err)
    });
  }
}
