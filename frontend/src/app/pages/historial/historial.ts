import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { ReciboService } from '../../services/recibo.service';
import { AuthService } from '../../services/auth.service';
import { NotificacionService } from '../../services/notificacion';

@Component({
  selector: 'app-historial',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './historial.html',
  styleUrl: './historial.css'
})
export class HistorialComponent implements OnInit {
  private reciboService = inject(ReciboService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private notificacionService = inject(NotificacionService);

  recibos: any[] = [];
  total: number = 0;
  paginaActual: number = 1;
  limite: number = 10;
  filtroServicio: string = '';
  esAdmin: boolean = false;
  cargando: boolean = true;

  ngOnInit() {
    this.esAdmin = this.authService.isAdmin();
    this.cargarRecibos();
  }

  cargarRecibos() {
    this.cargando = true;
    const filtros = {
      servicio: this.filtroServicio,
      page: this.paginaActual,
      limit: this.limite
    };

    this.reciboService.getRecibos(filtros).subscribe({
      next: (res) => {
        this.recibos = res.data;
        this.total = res.total;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar historial', err);
        this.cargando = false;
        this.notificacionService.mostrar('No se pudo conectar con el servidor', 'is-danger');
      }
    });
  }

  cambiarPagina(nuevaPagina: number) {
    this.paginaActual = nuevaPagina;
    this.cargarRecibos();
  }

  aplicarFiltro() {
    this.paginaActual = 1;
    this.cargarRecibos();
  }

  get paginas(): number[] {
    const totalPaginas = Math.ceil(this.total / this.limite);
    return Array.from({ length: totalPaginas }, (_, i) => i + 1);
  }

  eliminarRecibo(id: number) {
    if (confirm('¿Estás seguro de eliminar este recibo? Esta acción no se puede deshacer.')) {
      this.reciboService.borrarRecibo(id).subscribe({
        next: () => {
          this.notificacionService.mostrar('Recibo eliminado con éxito', 'is-success');
          this.cargarRecibos();
        },
        error: () => {
          this.notificacionService.mostrar('Error al borrar el recibo', 'is-danger');
        }
      });
    }
  }

  prepararEdicion(recibo: any) {
    this.router.navigate(['/editar-recibo', recibo.id]);
  }
}