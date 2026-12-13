import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { authGuard } from './services/auth.guard';
import { NuevoReciboComponent } from './pages/nuevo-recibo/nuevo-recibo';
import { HistorialComponent } from './pages/historial/historial';
import { EditarReciboComponent } from './pages/editar-recibo/editar-recibo';
import { RegistroComponent } from './pages/registro/registro';
// ...



export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'nuevo-recibo', component: NuevoReciboComponent, canActivate: [authGuard] }, // <-- NUEVA
  { path: 'historial', component: HistorialComponent, canActivate: [authGuard] }, // <-- NUEVA
  { path: 'editar-recibo/:id', component: EditarReciboComponent, canActivate: [authGuard] },

  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];