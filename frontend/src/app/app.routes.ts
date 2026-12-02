import { Routes } from '@angular/router';
import { HospedesComponent } from './pages/hospedes/hospedes.component';
import { QuartosComponent } from './pages/quartos/quartos.component';
import { ReservasComponent } from './pages/reservas/reservas.component';
import { FaturasComponent } from './pages/faturas/faturas.component';

export const routes: Routes = [
  { path: '', redirectTo: 'hospedes', pathMatch: 'full' },
  { path: 'hospedes', component: HospedesComponent },
  { path: 'quartos', component: QuartosComponent },
  { path: 'reservas', component: ReservasComponent },
  { path: 'faturas', component: FaturasComponent },
  { path: '**', redirectTo: 'hospedes' }
];
