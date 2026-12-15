import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Footer } from './components/footer/footer';
import { NotificacionService } from './services/notificacion';

@Component({
  imports: [RouterOutlet, Footer, CommonModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('frontend');
  
  
  private notificacionService = inject(NotificacionService);
  
  
  notificaciones$ = this.notificacionService.notificaciones$;

  cerrarNotificacion(id: number) {
    this.notificacionService.cerrar(id);
  }
}