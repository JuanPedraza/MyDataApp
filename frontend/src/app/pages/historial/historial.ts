import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ReciboService } from '../../services/recibo.service';
import { AuthService } from '../../services/auth.service';


@Component({
  selector: 'app-historial',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './historial.html',
  styleUrl: './historial.css'
})
export class HistorialComponent implements OnInit {
  recibos: any[] = [];
  total: number = 0;
  paginaActual: number = 1;
  limite: number = 10;
  filtroServicio: string = '';
  esAdmin: boolean = false;

  constructor(
    private reciboService: ReciboService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit() {
    this.esAdmin = this.authService.isAdmin();
    this.cargarRecibos();
  }

  cargarRecibos() {
    const filtros = {
      servicio: this.filtroServicio,
      page: this.paginaActual,
      limit: this.limite
    };

    this.reciboService.getRecibos(filtros).subscribe({
      next: (res) => {
        this.recibos = res.data;
        this.total = res.total;
        this.cdr.detectChanges();
      },
            error: (err) => {
        console.error('Error al cargar historial', err);
        alert('⚠️ No se pudo conectar con el servidor. Verifica que FastAPI esté corriendo.');
      }
    });
  }

  cambiarPagina(nuevaPagina: number) {
    this.paginaActual = nuevaPagina;
    this.cargarRecibos();
  }

  aplicarFiltro() {
    this.paginaActual = 1; // Reiniciar a la primera página al filtrar
    this.cargarRecibos();
  }

  // Para generar el arreglo de páginas en el HTML
  get paginas(): number[] {
    const totalPaginas = Math.ceil(this.total / this.limite);
    return Array.from({ length: totalPaginas }, (_, i) => i + 1);
  }

  eliminarRecibo(id: number) {
    if (confirm('¿Estás seguro de eliminar este recibo? Esta acción no se puede deshacer.')) {
      this.reciboService.borrarRecibo(id).subscribe({
        next: () => {
          this.cargarRecibos(); // Recargar la tabla
        },
        error: (err) => alert('Error al borrar el recibo')
      });
    }
  }

  prepararEdicion(recibo: any) {
    // Navegar al formulario de edición pasando el ID
    this.router.navigate(['/editar-recibo', recibo.id]);
  }
}