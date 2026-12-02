import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HotelApiService } from '../../services/hotel-api.service';
import { NotificationService } from '../../services/notification.service';
import { Hospede, Quarto, Reserva } from '../../models/hotel.models';

@Component({
  selector: 'app-reservas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-7xl mx-auto space-y-6">
      @if (view === 'list') {
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-2xl font-bold text-slate-900">Reservas & Estadias</h2>
            <p class="text-sm text-slate-500">Controle de reservas, check-in, check-out e cancelamentos (RF003 a RF005).</p>
          </div>
          <button (click)="view = 'create'" class="bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2.5 rounded-lg text-sm font-medium shadow">
            + Nova reserva
          </button>
        </div>

        <div class="flex gap-2 flex-wrap">
          @for (st of statusList; track st) {
            <button (click)="abaStatus = st"
                    class="px-3 py-1.5 rounded-lg text-xs font-medium"
                    [ngClass]="abaStatus === st ? 'bg-emerald-800 text-white' : 'bg-white border text-slate-600'">
              {{ st.replace('_', ' ') }}
            </button>
          }
        </div>

        <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table class="w-full text-left text-sm">
            <thead class="bg-slate-50 border-b text-xs uppercase text-slate-600">
              <tr>
                <th class="px-5 py-3.5">#</th>
                <th class="px-5 py-3.5">Titular</th>
                <th class="px-5 py-3.5">Quarto</th>
                <th class="px-5 py-3.5">Período</th>
                <th class="px-5 py-3.5">Valor Diárias</th>
                <th class="px-5 py-3.5">Status</th>
                <th class="px-5 py-3.5 text-right">Operações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (r of reservasFiltradas; track r.idReserva) {
                <tr class="hover:bg-slate-50/70">
                  <td class="px-5 py-4 font-mono text-xs">#{{ r.idReserva }}</td>
                  <td class="px-5 py-4 font-semibold text-slate-900">{{ r.hospede.nome }}</td>
                  <td class="px-5 py-4">Quarto {{ r.quarto.numero }} ({{ r.quarto.tipo }})</td>
                  <td class="px-5 py-4 text-xs">{{ r.dataEntrada }} → {{ r.dataSaida }}</td>
                  <td class="px-5 py-4 font-medium">R$ {{ r.valor | number:'1.2-2' }}</td>
                  <td class="px-5 py-4">
                    <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                          [ngClass]="{
                            'bg-emerald-100 text-emerald-800': r.status === 'EM_ESTADIA',
                            'bg-blue-100 text-blue-800': r.status === 'CONFIRMADA',
                            'bg-slate-200 text-slate-700': r.status === 'CONCLUIDA',
                            'bg-rose-100 text-rose-800': r.status === 'CANCELADA' || r.status === 'NO_SHOW'
                          }">
                      {{ r.status }}
                    </span>
                  </td>
                  <td class="px-5 py-4 text-right space-x-1.5">
                    @if (r.status === 'CONFIRMADA') {
                      <button (click)="checkin(r.idReserva)" class="px-2.5 py-1 bg-emerald-700 text-white rounded text-xs hover:bg-emerald-800">Check-in</button>
                    }
                    @if (r.status === 'EM_ESTADIA') {
                      <button (click)="checkout(r.idReserva)" class="px-2.5 py-1 bg-slate-800 text-white rounded text-xs hover:bg-slate-900">Check-out</button>
                    }
                    <button (click)="abrirFatura(r.idReserva)" class="px-2.5 py-1 border border-emerald-700 text-emerald-800 rounded text-xs hover:bg-emerald-50">Fatura</button>
                    @if (r.status === 'CONFIRMADA' || r.status === 'EM_ESTADIA') {
                      <button (click)="cancelar(r.idReserva)" class="px-2 py-1 text-rose-600 hover:bg-rose-50 rounded text-xs">Cancelar</button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (view === 'create') {
        <div class="max-w-4xl mx-auto">
          <div class="flex items-center gap-3 mb-6">
            <button (click)="view = 'list'" class="px-3 py-1.5 border rounded-lg text-xs">← Voltar</button>
            <div>
              <h2 class="text-2xl font-bold text-slate-900">Nova Reserva</h2>
              <p class="text-sm text-slate-500">Validação automática de maioridade do titular e conflito de datas.</p>
            </div>
          </div>

          <form (ngSubmit)="criarReserva()" class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-medium text-slate-700 mb-1">Titular da Reserva *</label>
                <select required [(ngModel)]="form.idHospede" name="idHospede" class="w-full px-3.5 py-2 border rounded-lg text-sm bg-white">
                  <option value="">Selecione um hóspede...</option>
                  @for (h of hospedes; track h.idHospede) {
                    <option [value]="h.idHospede">
                      {{ h.nome }} ({{ h.numeroDocumento }}) {{ h.menorDeIdade ? '⚠️ MENOR' : '' }}
                    </option>
                  }
                </select>
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-700 mb-1">Quarto *</label>
                <select required [(ngModel)]="form.idQuarto" name="idQuarto" class="w-full px-3.5 py-2 border rounded-lg text-sm bg-white">
                  <option value="">Selecione o quarto...</option>
                  @for (q of quartos; track q.idQuarto) {
                    <option [value]="q.idQuarto">Quarto {{ q.numero }} - {{ q.tipo }} (R$ {{ q.valorDiaria }}/noite)</option>
                  }
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-medium text-slate-700 mb-1">Data Check-in *</label>
                <input required type="date" [(ngModel)]="form.dataEntrada" name="dataEntrada" class="w-full px-3.5 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-700 mb-1">Data Check-out *</label>
                <input required type="date" [(ngModel)]="form.dataSaida" name="dataSaida" class="w-full px-3.5 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-700 mb-1">Política de Reembolso</label>
                <select [(ngModel)]="form.politicaReembolso" name="politicaReembolso" class="w-full px-3.5 py-2 border rounded-lg text-sm bg-white">
                  <option value="NAO_REEMBOLSAVEL">Não Reembolsável</option>
                  <option value="REEMBOLSO_PARCIAL">Reembolso Parcial</option>
                  <option value="REEMBOLSO_TOTAL">100% Reembolsável</option>
                </select>
              </div>
            </div>

            <div class="flex justify-end gap-3 pt-4 border-t">
              <button type="button" (click)="view = 'list'" class="px-4 py-2 border rounded-lg text-sm">Cancelar</button>
              <button type="submit" class="px-6 py-2 bg-emerald-800 text-white rounded-lg text-sm font-medium hover:bg-emerald-900">
                Confirmar Reserva
              </button>
            </div>
          </form>
        </div>
      }
    </div>
  `
})
export class ReservasComponent implements OnInit {
  private api = inject(HotelApiService);
  private notify = inject(NotificationService);
  private router = inject(Router);

  reservas: Reserva[] = [];
  hospedes: Hospede[] = [];
  quartos: Quarto[] = [];
  view: 'list' | 'create' = 'list';
  abaStatus = 'TODAS';
  statusList = ['TODAS', 'CONFIRMADA', 'EM_ESTADIA', 'CONCLUIDA', 'CANCELADA'];

  form = { idHospede: '', idQuarto: '', dataEntrada: '', dataSaida: '', politicaReembolso: 'REEMBOLSO_PARCIAL' };

  get reservasFiltradas() {
    return this.abaStatus === 'TODAS' ? this.reservas : this.reservas.filter(r => r.status === this.abaStatus);
  }

  ngOnInit() { this.carregar(); }

  carregar() {
    this.api.listarReservas().subscribe({ next: d => this.reservas = d, error: e => this.notify.handleError(e) });
    this.api.listarHospedes().subscribe({ next: d => this.hospedes = d });
    this.api.listarQuartos().subscribe({ next: d => this.quartos = d });
  }

  criarReserva() {
    this.api.criarReserva({
      ...this.form,
      idHospede: Number(this.form.idHospede),
      idQuarto: Number(this.form.idQuarto)
    }).subscribe({
      next: () => {
        this.notify.show('success', 'Reserva confirmada e fatura gerada!');
        this.view = 'list';
        this.carregar();
      },
      error: (err) => this.notify.handleError(err)
    });
  }

  checkin(id: number) {
    this.api.realizarCheckin(id).subscribe({
      next: () => { this.notify.show('success', 'Check-in realizado!'); this.carregar(); },
      error: (err) => this.notify.handleError(err)
    });
  }

  checkout(id: number) {
    this.api.realizarCheckout(id).subscribe({
      next: () => { this.notify.show('success', 'Check-out concluído!'); this.carregar(); },
      error: (err) => this.notify.handleError(err)
    });
  }

  cancelar(id: number) {
    this.api.cancelarReserva(id, false).subscribe({
      next: () => { this.notify.show('success', 'Reserva cancelada.'); this.carregar(); },
      error: (err) => this.notify.handleError(err)
    });
  }

  abrirFatura(idReserva: number) {
    this.router.navigate(['/faturas'], { queryParams: { reservaId: idReserva } });
  }
}
