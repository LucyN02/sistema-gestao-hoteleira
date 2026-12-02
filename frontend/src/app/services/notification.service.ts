import { Injectable, signal } from '@angular/core';

export interface AlertMessage {
  type: 'success' | 'error';
  text: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  alert = signal<AlertMessage | null>(null);

  show(type: 'success' | 'error', text: string) {
    this.alert.set({ type, text });
    setTimeout(() => this.alert.set(null), 5000);
  }

  handleError(err: any) {
    const msg = err?.error?.error || err?.message || 'Erro inesperado ao comunicar com a API.';
    this.show('error', msg);
  }
}
