import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { HotelApiService } from '../../services/hotel-api.service';
import { NotificationService } from '../../services/notification.service';
import { FaturaResumo, Reserva } from '../../models/hotel.models';

@Component({
  selector: 'app-faturas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold text-slate-900">Faturamento, Consumos & Caixa</h2>
          <p class="text-sm text-slate-500">Cálculo dinâmico equivalente à VIEW vw_fatura_total (RF007 / RF008).</p>
        </div>

        <div class="w-full sm:w-80">
          <label class="block text-xs font-medium text-slate-600 mb-1">Selecionar Reserva:</label>
          <select [(ngModel)]="reservaSelecionada" (ngModelChange)="carregarFatura($event)"
                  class="w-full px-3 py-2 border rounded-lg text-sm bg-white font-medium">
            @for (r of reservas; track r.idReserva) {
              <option [value]="r.idReserva">Reserva #{{ r.idReserva }} - {{ r.hospede.nome }} (Qto {{ r.quarto.numero }})</option>
            }
          </select>
        </div>
      </div>

      @if (fatura) {
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 space-y-6">
            <!-- Consumos -->
            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 class="font-semibold text-slate-900">Consumos & Serviços Extras</h3>
              <form (ngSubmit)="addConsumo()" class="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input required type="text" placeholder="Descrição..." [(ngModel)]="consumoForm.descricao" name="desc"
                       class="sm:col-span-2 px-3 py-2 border rounded-lg text-sm" />
                <input required type="number" min="1" [(ngModel)]="consumoForm.quantidade" name="qtd"
                       class="px-3 py-2 border rounded-lg text-sm" />
                <div class="flex gap-2">
                  <input required type="number" step="0.01" min="0" placeholder="Valor Un." [(ngModel)]="consumoForm.valorUnitario" name="val"
                         class="w-full px-3 py-2 border rounded-lg text-sm" />
                  <button type="submit" class="px-3 py-2 bg-emerald-800 text-white rounded-lg text-sm font-medium">+</button>
                </div>
              </form>

              <table class="w-full text-left text-xs mt-3">
                <thead class="bg-slate-50 border-b text-slate-500">
                  <tr>
                    <th class="py-2 px-3">Descrição</th>
                    <th class="py-2 px-3">Qtd</th>
                    <th class="py-2 px-3">Unitário</th>
                    <th class="py-2 px-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody class="divide-y">
                  @for (c of fatura.consumos; track c.idConsumo) {
                    <tr>
                      <td class="py-2.5 px-3 font-medium">{{ c.descricao }}</td>
                      <td class="py-2.5 px-3">{{ c.quantidade }}</td>
                      <td class="py-2.5 px-3">R$ {{ c.valorUnitario | number:'1.2-2' }}</td>
                      <td class="py-2.5 px-3 text-right font-semibold">R$ {{ (c.quantidade * c.valorUnitario) | number:'1.2-2' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <!-- Pagamentos -->
            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 class="font-semibold text-slate-900">Pagamentos & Reembolsos (RF008)</h3>
              <form (ngSubmit)="pagar()" class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select [(ngModel)]="pgtoForm.formaPagamento" name="forma" class="px-3 py-2 border rounded-lg text-sm bg-white">
                  <option value="PIX">PIX</option>
                  <option value="CARTAO">Cartão Crédito/Débito</option>
                  <option value="DINHEIRO">Dinheiro</option>
                </select>
                <input required type="number" step="0.01" min="0.01" placeholder="Valor (R$)" [(ngModel)]="pgtoForm.valor" name="pgtoVal"
                       class="px-3 py-2 border rounded-lg text-sm" />
                <button type="submit" class="bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-sm font-medium py-2">
                  Registrar Pagamento
                </button>
              </form>

              <table class="w-full text-left text-xs mt-3">
                <thead class="bg-slate-50 border-b text-slate-500">
                  <tr>
                    <th class="py-2 px-3">Forma</th>
                    <th class="py-2 px-3">Valor</th>
                    <th class="py-2 px-3">Status</th>
                    <th class="py-2 px-3 text-right">Estorno</th>
                  </tr>
                </thead>
                <tbody class="divide-y">
                  @for (p of fatura.pagamentos; track p.idPagamento) {
                    <tr>
                      <td class="py-2.5 px-3 font-medium">{{ p.formaPagamento }}</td>
                      <td class="py-2.5 px-3 font-semibold">R$ {{ p.valor | number:'1.2-2' }}</td>
                      <td class="py-2.5 px-3">
                        <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                              [ngClass]="p.status === 'PAGO' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'">
                          {{ p.status }}
                        </span>
                      </td>
                      <td class="py-2.5 px-3 text-right">
                        @if (p.status === 'PAGO') {
                          <button (click)="reembolsar(p.idPagamento)" class="text-rose-600 hover:underline">Reembolsar</button>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Resumo Fatura -->
          <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit space-y-4">
            <div class="border-b pb-3">
              <span class="text-xs uppercase font-semibold text-emerald-700">Fatura #{{ fatura.idFatura }}</span>
              <h3 class="text-lg font-bold text-slate-900">{{ fatura.nomeHospede }}</h3>
              <p class="text-xs text-slate-500">Quarto {{ fatura.numeroQuarto }}</p>
            </div>

            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-slate-600">Diárias:</span>
                <span class="font-medium">R$ {{ fatura.valorDiarias | number:'1.2-2' }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-600">Consumos:</span>
                <span class="font-medium">R$ {{ fatura.valorConsumos | number:'1.2-2' }}</span>
              </div>

              <div class="pt-2 border-t space-y-2">
                <div class="flex items-center justify-between text-xs">
                  <span>Taxas (R$):</span>
                  <input type="number" step="0.01" [(ngModel)]="ajustes.taxas" class="w-24 px-2 py-1 border rounded text-right" />
                </div>
                <div class="flex items-center justify-between text-xs">
                  <span>Desconto (R$):</span>
                  <input type="number" step="0.01" [(ngModel)]="ajustes.desconto" class="w-24 px-2 py-1 border rounded text-right" />
                </div>
                <button (click)="salvarAjustes()" class="w-full py-1.5 bg-slate-100 hover:bg-slate-200 rounded text-xs font-medium">
                  Recalcular Totais
                </button>
              </div>

              <div class="pt-3 border-t flex justify-between text-base font-bold text-slate-900">
                <span>Total Geral:</span>
                <span>R$ {{ fatura.valorTotal | number:'1.2-2' }}</span>
              </div>
              <div class="flex justify-between text-xs text-emerald-700 font-semibold">
                <span>Total Pago:</span>
                <span>- R$ {{ fatura.totalPago | number:'1.2-2' }}</span>
              </div>
              <div class="p-3 rounded-lg bg-slate-50 border flex justify-between items-center">
                <span class="text-xs font-semibold text-slate-600">Saldo Pendente:</span>
                <span class="text-lg font-bold text-rose-600">R$ {{ fatura.saldoPendente | number:'1.2-2' }}</span>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class FaturasComponent implements OnInit {
  private api = inject(HotelApiService);
  private notify = inject(NotificationService);
  private route = inject(ActivatedRoute);

  reservas: Reserva[] = [];
  reservaSelecionada = 0;
  fatura: FaturaResumo | null = null;

  consumoForm = { descricao: '', quantidade: 1, valorUnitario: 0 };
  pgtoForm = { formaPagamento: 'PIX', valor: 0 };
  ajustes = { taxas: 0, desconto: 0 };

  ngOnInit() {
    const queryId = Number(this.route.snapshot.queryParamMap.get('reservaId'));
    this.api.listarReservas().subscribe({
      next: (list) => {
        this.reservas = list;
        if (queryId) {
          this.reservaSelecionada = queryId;
          this.carregarFatura(queryId);
        } else if (list.length > 0) {
          this.reservaSelecionada = list[0].idReserva;
          this.carregarFatura(list[0].idReserva);
        }
      }
    });
  }

  carregarFatura(id: number) {
    if (!id) return;
    this.api.obterFatura(Number(id)).subscribe({
      next: (f) => {
        this.fatura = f;
        this.ajustes = { taxas: f.taxas, desconto: f.desconto };
        this.pgtoForm.valor = f.saldoPendente > 0 ? f.saldoPendente : 0;
      },
      error: (err) => this.notify.handleError(err)
    });
  }

  addConsumo() {
    this.api.adicionarConsumo(this.reservaSelecionada, this.consumoForm).subscribe({
      next: () => {
        this.notify.show('success', 'Consumo lançado!');
        this.consumoForm = { descricao: '', quantidade: 1, valorUnitario: 0 };
        this.carregarFatura(this.reservaSelecionada);
      },
      error: (err) => this.notify.handleError(err)
    });
  }

  salvarAjustes() {
    this.api.atualizarFatura(this.reservaSelecionada, this.ajustes.taxas, this.ajustes.desconto).subscribe({
      next: () => {
        this.notify.show('success', 'Taxas/Descontos atualizados!');
        this.carregarFatura(this.reservaSelecionada);
      },
      error: (err) => this.notify.handleError(err)
    });
  }

  pagar() {
    this.api.registrarPagamento(this.reservaSelecionada, this.pgtoForm).subscribe({
      next: () => {
        this.notify.show('success', 'Pagamento registrado!');
        this.carregarFatura(this.reservaSelecionada);
      },
      error: (err) => this.notify.handleError(err)
    });
  }

  reembolsar(idPagamento: number) {
    this.api.reembolsarPagamento(idPagamento).subscribe({
      next: () => {
        this.notify.show('success', 'Pagamento estornado.');
        this.carregarFatura(this.reservaSelecionada);
      },
      error: (err) => this.notify.handleError(err)
    });
  }
}
