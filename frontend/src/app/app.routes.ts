import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login';
import { RegistroComponent } from './pages/registro/registro';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { HistorialComponent } from './pages/historial/historial';
import { NuevoReciboComponent } from './pages/nuevo-recibo/nuevo-recibo';
import { EditarReciboComponent } from './pages/editar-recibo/editar-recibo';
import { authGuard } from './services/auth.guard';
import { adminGuard } from './services/admin-guard'; 

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'historial', component: HistorialComponent, canActivate: [authGuard] },
  { path: 'nuevo-recibo', component: NuevoReciboComponent, canActivate: [authGuard, adminGuard] },
  { path: 'editar-recibo/:id', component: EditarReciboComponent, canActivate: [authGuard, adminGuard] },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];