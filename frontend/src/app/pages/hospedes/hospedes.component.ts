import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HotelApiService } from '../../services/hotel-api.service';
import { NotificationService } from '../../services/notification.service';
import { Hospede } from '../../models/hotel.models';

@Component({
  selector: 'app-hospedes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-7xl mx-auto space-y-6">
      @if (view === 'list') {
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-2xl font-bold text-slate-900">Hóspedes</h2>
            <p class="text-sm text-slate-500">Gerencie o cadastro de titulares e acompanhantes (RF001).</p>
          </div>
          <button (click)="abrirCadastro()"
                  class="bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2.5 rounded-lg text-sm font-medium shadow">
            + Cadastrar hóspede
          </button>
        </div>

        <div class="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4">
          <input type="text" [(ngModel)]="search" (ngModelChange)="carregar()"
                 placeholder="Buscar por nome ou documento..."
                 class="w-full max-w-md px-4 py-2 border rounded-lg text-sm" />
          <span class="text-xs text-slate-500 font-medium">{{ hospedes.length }} registros</span>
        </div>

        <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table class="w-full text-left text-sm">
            <thead class="bg-slate-50 border-b text-xs uppercase text-slate-600">
              <tr>
                <th class="px-6 py-3.5">Hóspede</th>
                <th class="px-6 py-3.5">Documento</th>
                <th class="px-6 py-3.5">Contato</th>
                <th class="px-6 py-3.5">Idade</th>
                <th class="px-6 py-3.5">Perfil</th>
                <th class="px-6 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (h of hospedes; track h.idHospede) {
                <tr class="hover:bg-slate-50/70">
                  <td class="px-6 py-4">
                    <div class="font-semibold text-slate-900">{{ h.nome }}</div>
                    <div class="text-xs text-slate-400">{{ h.endereco }}</div>
                  </td>
                  <td class="px-6 py-4">
                    <span class="px-2 py-0.5 bg-slate-100 rounded text-xs font-medium mr-2">{{ h.tipoDocumento }}</span>
                    <span class="font-mono text-xs">{{ h.numeroDocumento }}</span>
                  </td>
                  <td class="px-6 py-4 text-xs">
                    <div>{{ h.telefone || '—' }}</div>
                    <div class="text-slate-400">{{ h.email || '—' }}</div>
                  </td>
                  <td class="px-6 py-4">
                    <span>{{ h.idade }} anos</span>
                    @if (h.menorDeIdade) {
                      <span class="ml-1.5 px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded text-[10px] font-semibold">Menor</span>
                    }
                  </td>
                  <td class="px-6 py-4">
                    <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                          [ngClass]="{
                            'bg-emerald-100 text-emerald-800': h.perfil === 'VIP',
                            'bg-purple-100 text-purple-800': h.perfil === 'INCOGNITO',
                            'bg-rose-100 text-rose-800': h.perfil === 'RED_FLAG',
                            'bg-slate-100 text-slate-600': h.perfil === 'REGULAR'
                          }">
                      {{ h.perfil }}
                    </span>
                  </td>
                  <td class="px-6 py-4 text-right space-x-2">
                    <button (click)="abrirEdicao(h)" class="text-xs font-medium text-emerald-800 hover:underline">Editar</button>
                    <button (click)="deleteModal = h" class="text-xs font-medium text-rose-600 hover:underline">Excluir</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (view === 'create' || view === 'edit') {
        <div class="max-w-5xl mx-auto">
          <div class="flex items-center gap-3 mb-6">
            <button (click)="view = 'list'" class="px-3 py-1.5 border rounded-lg text-xs hover:bg-slate-100">← Voltar</button>
            <div>
              <h2 class="text-2xl font-bold text-slate-900">{{ view === 'create' ? 'Cadastrar hóspede' : 'Editar hóspede' }}</h2>
              <p class="text-sm text-slate-500">Ficha Nacional de Registro de Hóspedes (FNRH / RF001)</p>
            </div>
          </div>

          <form (ngSubmit)="salvar()" class="space-y-6">
            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 class="font-semibold text-slate-900 border-b pb-2">1. Dados Pessoais</h3>
              <div>
                <label class="block text-xs font-medium text-slate-700 mb-1">Nome Completo *</label>
                <input required type="text" [(ngModel)]="form.nome" name="nome" class="w-full px-3.5 py-2 border rounded-lg text-sm" />
              </div>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label class="block text-xs font-medium text-slate-700 mb-1">Tipo Documento *</label>
                  <select [(ngModel)]="form.tipoDocumento" name="tipoDocumento" class="w-full px-3.5 py-2 border rounded-lg text-sm bg-white">
                    <option value="CPF">CPF</option>
                    <option value="PASSAPORTE">Passaporte</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-medium text-slate-700 mb-1">Número Documento *</label>
                  <input required type="text" [(ngModel)]="form.numeroDocumento" name="numeroDocumento" class="w-full px-3.5 py-2 border rounded-lg text-sm font-mono" />
                </div>
                <div>
                  <label class="block text-xs font-medium text-slate-700 mb-1">Data Nascimento *</label>
                  <input required type="date" [(ngModel)]="form.dataNascimento" name="dataNascimento" class="w-full px-3.5 py-2 border rounded-lg text-sm" />
                </div>
              </div>
            </div>

            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 class="font-semibold text-slate-900 border-b pb-2">2. Contato e Endereço (Telefone ou E-mail obrigatório)</h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-medium text-slate-700 mb-1">Telefone / WhatsApp</label>
                  <input type="text" [(ngModel)]="form.telefone" name="telefone" class="w-full px-3.5 py-2 border rounded-lg text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-medium text-slate-700 mb-1">E-mail</label>
                  <input type="email" [(ngModel)]="form.email" name="email" class="w-full px-3.5 py-2 border rounded-lg text-sm" />
                </div>
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-700 mb-1">Endereço Completo *</label>
                <input required type="text" [(ngModel)]="form.endereco" name="endereco" class="w-full px-3.5 py-2 border rounded-lg text-sm" />
              </div>
            </div>

            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 class="font-semibold text-slate-900 border-b pb-2">3. Perfil & Preferências</h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-medium text-slate-700 mb-1">Perfil</label>
                  <select [(ngModel)]="form.perfil" name="perfil" class="w-full px-3.5 py-2 border rounded-lg text-sm bg-white">
                    <option value="REGULAR">Regular</option>
                    <option value="VIP">VIP</option>
                    <option value="INCOGNITO">Incógnito</option>
                    <option value="RED_FLAG">Red Flag / Alerta</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-medium text-slate-700 mb-1">Restrições Alimentares</label>
                  <input type="text" [(ngModel)]="form.restricoesAlimentares" name="restricoesAlimentares" class="w-full px-3.5 py-2 border rounded-lg text-sm" />
                </div>
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-700 mb-1">Observações</label>
                <textarea rows="3" [(ngModel)]="form.observacoes" name="observacoes" class="w-full px-3.5 py-2 border rounded-lg text-sm"></textarea>
              </div>
            </div>

            <div class="flex justify-end gap-3">
              <button type="button" (click)="view = 'list'" class="px-4 py-2 border rounded-lg text-sm">Cancelar</button>
              <button type="submit" class="px-6 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-sm font-medium">
                {{ view === 'create' ? 'Cadastrar Hóspede' : 'Salvar Alterações' }}
              </button>
            </div>
          </form>
        </div>
      }

      @if (deleteModal) {
        <div class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h3 class="text-lg font-bold text-slate-900">Excluir este hóspede?</h3>
            <p class="text-sm text-slate-500 mt-1 mb-5">
              Confirma a exclusão de <strong>{{ deleteModal.nome }}</strong>? Caso possua reservas vinculadas, o banco bloqueará a operação.
            </p>
            <div class="flex justify-end gap-3">
              <button (click)="deleteModal = null" class="px-4 py-2 border rounded-lg text-sm">Cancelar</button>
              <button (click)="confirmarExclusao()" class="px-4 py-2 bg-rose-600 text-white rounded-lg text-sm font-medium">Excluir</button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class HospedesComponent implements OnInit {
  private api = inject(HotelApiService);
  private notify = inject(NotificationService);

  hospedes: Hospede[] = [];
  view: 'list' | 'create' | 'edit' = 'list';
  search = '';
  selectedId?: number;
  deleteModal: Hospede | null = null;

  form: Hospede = this.emptyForm();

  ngOnInit() {
    this.carregar();
  }

  emptyForm(): Hospede {
    return {
      nome: '', tipoDocumento: 'CPF', numeroDocumento: '', dataNascimento: '',
      telefone: '', email: '', endereco: '', perfil: 'REGULAR', restricoesAlimentares: '', observacoes: ''
    };
  }

  carregar() {
    this.api.listarHospedes(this.search).subscribe({
      next: (data) => (this.hospedes = data),
      error: (err) => this.notify.handleError(err)
    });
  }

  abrirCadastro() {
    this.form = this.emptyForm();
    this.view = 'create';
  }

  abrirEdicao(h: Hospede) {
    this.selectedId = h.idHospede;
    this.form = { ...h };
    this.view = 'edit';
  }

  salvar() {
    if (this.view === 'create') {
      this.api.criarHospede(this.form).subscribe({
        next: () => {
          this.notify.show('success', 'Hóspede cadastrado com sucesso!');
          this.view = 'list';
          this.carregar();
        },
        error: (err) => this.notify.handleError(err)
      });
    } else if (this.selectedId) {
      this.api.atualizarHospede(this.selectedId, this.form).subscribe({
        next: () => {
          this.notify.show('success', 'Dados do hóspede atualizados!');
          this.view = 'list';
          this.carregar();
        },
        error: (err) => this.notify.handleError(err)
      });
    }
  }

  confirmarExclusao() {
    if (!this.deleteModal?.idHospede) return;
    this.api.excluirHospede(this.deleteModal.idHospede).subscribe({
      next: () => {
        this.notify.show('success', 'Hóspede removido com sucesso.');
        this.deleteModal = null;
        this.carregar();
      },
      error: (err) => {
        this.notify.handleError(err);
        this.deleteModal = null;
      }
    });
  }
}
