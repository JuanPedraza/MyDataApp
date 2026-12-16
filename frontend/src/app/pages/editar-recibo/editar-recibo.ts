import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { ReciboService } from '../../services/recibo.service';
import { mensajeDeError } from '../../utils/api-errors';

@Component({
  selector: 'app-editar-recibo',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './editar-recibo.html',
  styleUrl: './editar-recibo.css'
})
export class EditarReciboComponent implements OnInit {
  private reciboService = inject(ReciboService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  idRecibo = 0;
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

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.idRecibo = Number(params.get('id'));
      this.cargarRecibo();
    });
  }

  cargarRecibo() {
    this.reciboService.obtenerReciboPorId(this.idRecibo).subscribe({
      next: (res) => {
        this.recibo = {
          ...res,
          fecha_corte: res.fecha_corte.split('T')[0]
        };
      },
      error: (err) => {
        this.mensajeError = mensajeDeError(err);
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
        this.mensajeError = mensajeDeError(err);
      }
    });
  }
}