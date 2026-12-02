import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Hospede, Quarto, Reserva, Consumo, Pagamento, FaturaResumo, StatusQuarto
} from '../models/hotel.models';

@Injectable({ providedIn: 'root' })
export class HotelApiService {
  private http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api';

  // --- HÓSPEDES ---
  listarHospedes(search = ''): Observable<Hospede[]> {
    let params = new HttpParams();
    if (search.trim()) params = params.set('search', search.trim());
    return this.http.get<Hospede[]>(`${this.baseUrl}/hospedes`, { params });
  }

  criarHospede(hospede: Hospede): Observable<Hospede> {
    return this.http.post<Hospede>(`${this.baseUrl}/hospedes`, hospede);
  }

  atualizarHospede(id: number, hospede: Hospede): Observable<Hospede> {
    return this.http.put<Hospede>(`${this.baseUrl}/hospedes/${id}`, hospede);
  }

  excluirHospede(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/hospedes/${id}`);
  }

  // --- QUARTOS ---
  listarQuartos(): Observable<Quarto[]> {
    return this.http.get<Quarto[]>(`${this.baseUrl}/quartos`);
  }

  buscarDisponiveis(entrada: string, saida: string, capacidade: number): Observable<Quarto[]> {
    const params = new HttpParams()
      .set('entrada', entrada)
      .set('saida', saida)
      .set('capacidade', capacidade);
    return this.http.get<Quarto[]>(`${this.baseUrl}/quartos/disponiveis`, { params });
  }

  criarQuarto(quarto: Quarto): Observable<Quarto> {
    return this.http.post<Quarto>(`${this.baseUrl}/quartos`, quarto);
  }

  atualizarStatusQuarto(id: number, status: StatusQuarto): Observable<Quarto> {
    return this.http.patch<Quarto>(`${this.baseUrl}/quartos/${id}/status`, null, {
      params: new HttpParams().set('status', status)
    });
  }

  // --- RESERVAS ---
  listarReservas(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(`${this.baseUrl}/reservas`);
  }

  criarReserva(payload: any): Observable<Reserva> {
    return this.http.post<Reserva>(`${this.baseUrl}/reservas`, payload);
  }

  realizarCheckin(id: number): Observable<Reserva> {
    return this.http.post<Reserva>(`${this.baseUrl}/reservas/${id}/checkin`, {});
  }

  realizarCheckout(id: number): Observable<Reserva> {
    return this.http.post<Reserva>(`${this.baseUrl}/reservas/${id}/checkout`, {});
  }

  cancelarReserva(id: number, noShow = false): Observable<Reserva> {
    return this.http.post<Reserva>(`${this.baseUrl}/reservas/${id}/cancelar`, {}, {
      params: new HttpParams().set('noShow', noShow)
    });
  }

  // --- CONSUMOS, FATURAS E PAGAMENTOS ---
  adicionarConsumo(idReserva: number, payload: any): Observable<Consumo> {
    return this.http.post<Consumo>(`${this.baseUrl}/reservas/${idReserva}/consumos`, payload);
  }

  obterFatura(idReserva: number): Observable<FaturaResumo> {
    return this.http.get<FaturaResumo>(`${this.baseUrl}/reservas/${idReserva}/fatura`);
  }

  atualizarFatura(idReserva: number, taxas: number, desconto: number): Observable<FaturaResumo> {
    const params = new HttpParams().set('taxas', taxas).set('desconto', desconto);
    return this.http.patch<FaturaResumo>(`${this.baseUrl}/reservas/${idReserva}/fatura`, null, { params });
  }

  registrarPagamento(idReserva: number, payload: any): Observable<Pagamento> {
    return this.http.post<Pagamento>(`${this.baseUrl}/reservas/${idReserva}/pagamentos`, payload);
  }

  reembolsarPagamento(idPagamento: number): Observable<Pagamento> {
    return this.http.post<Pagamento>(`${this.baseUrl}/pagamentos/${idPagamento}/reembolsar`, {});
  }
}
