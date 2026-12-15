import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Notificacion {
  mensaje: string;
  tipo: 'is-success' | 'is-danger' | 'is-warning' | 'is-info';
  id: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificacionService {
  private notificacionesSubject = new BehaviorSubject<Notificacion[]>([]);
  public notificaciones$ = this.notificacionesSubject.asObservable();
  private contador = 0;

  mostrar(mensaje: string, tipo: Notificacion['tipo'] = 'is-info', duracion = 4000) {
    const id = ++this.contador;
    const nueva: Notificacion = { mensaje, tipo, id };
    const actuales = this.notificacionesSubject.value;
    this.notificacionesSubject.next([...actuales, nueva]);

    setTimeout(() => this.cerrar(id), duracion);
  }

  cerrar(id: number) {
    const actuales = this.notificacionesSubject.value.filter(n => n.id !== id);
    this.notificacionesSubject.next(actuales);
  }
}