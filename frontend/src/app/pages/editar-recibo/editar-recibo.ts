import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { ReciboService } from '../../services/recibo.service';

@Component({
  selector: 'app-editar-recibo',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './editar-recibo.html',
  styleUrl: './editar-recibo.css'
})
export class EditarReciboComponent implements OnInit {
  idRecibo: number = 0;
  recibo: any = {
    servicio: 'luz',
    periodo: '',
    fecha_corte: '',
    consumo: null,
    valor_unitario: null,
    valor_total: null,
    notas: ''
  };
  
  mensajeError = '';
  mensajeExito = '';

  constructor(
    private reciboService: ReciboService, 
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    // Obtener el ID de la URL
    this.route.paramMap.subscribe(params => {
      this.idRecibo = Number(params.get('id'));
      this.cargarRecibo();
    });
  }

    cargarRecibo() {
    this.reciboService.obtenerReciboPorId(this.idRecibo).subscribe({
      next: (res) => {
        // Formateamos la fecha para que el input type="date" la acepte (YYYY-MM-DD)
        this.recibo = { 
          ...res,
          fecha_corte: res.fecha_corte.split('T')[0] 
        };
      },
      error: (err) => {
        console.error('Error al cargar el recibo', err);
        this.mensajeError = 'No se pudo cargar el recibo.';
      }
    });
  }

  guardar() {
    if (!this.recibo.periodo || !this.recibo.fecha_corte || !this.recibo.valor_total) {
      this.mensajeError = 'Por favor, llena los campos obligatorios.';
      return;
    }

    this.reciboService.actualizarRecibo(this.idRecibo, this.recibo).subscribe({
      next: () => {
        this.mensajeExito = '¡Recibo actualizado con éxito!';
        setTimeout(() => this.router.navigate(['/historial']), 1500);
      },
      error: (err) => {
        this.mensajeError = 'Error al actualizar. Verifica tus permisos.';
      }
    });
  }
}