import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ReciboService } from '../../services/recibo.service';
import { mensajeDeError } from '../../utils/api-errors';

@Component({
  selector: 'app-nuevo-recibo',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './nuevo-recibo.html',
  styleUrl: './nuevo-recibo.css'
})
export class NuevoReciboComponent {
  private reciboService = inject(ReciboService);
  private router = inject(Router);

  recibo = {
    servicio: 'luz',
    periodo: '',
    fecha_corte: '',
    consumo: null as number | null,
    valor_unitario: null as number | null,
    valor_total: null as number | null,
    notas: ''
  };

  mensajeError = '';
  mensajeExito = '';

  guardar() {
    if (!this.recibo.periodo || !this.recibo.fecha_corte || !this.recibo.valor_total) {
      this.mensajeError = 'Por favor, llena los campos obligatorios.';
      return;
    }

    this.mensajeError = '';

    const payload: any = { ...this.recibo };
    if (payload.servicio === 'internet') {
      payload.consumo = null;
      payload.valor_unitario = null;
    }

    this.reciboService.crearRecibo(payload).subscribe({
      next: () => {
        this.mensajeExito = '¡Recibo guardado con éxito!';
        setTimeout(() => this.router.navigate(['/dashboard']), 1500);
      },
      error: (err) => {
        this.mensajeError = mensajeDeError(err);
      }
    });
  }
}