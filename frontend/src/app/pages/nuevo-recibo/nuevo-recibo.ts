import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ReciboService } from '../../services/recibo.service';

@Component({
  selector: 'app-nuevo-recibo',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './nuevo-recibo.html',
  styleUrl: './nuevo-recibo.css'
})
export class NuevoReciboComponent {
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

  constructor(private reciboService: ReciboService, private router: Router) {}

  guardar() {
    // Validaciones básicas
    if (!this.recibo.periodo || !this.recibo.fecha_corte || !this.recibo.valor_total) {
      this.mensajeError = 'Por favor, llena los campos obligatorios.';
      return;
    }

    this.mensajeError = '';
    
    // Limpiamos los datos según el servicio
    const payload = { ...this.recibo };
    if (payload.servicio === 'internet') {
      payload.consumo = null;
      payload.valor_unitario = null;
    }

    this.reciboService.crearRecibo(payload).subscribe({
      next: (res) => {
        this.mensajeExito = '¡Recibo guardado con éxito!';
        setTimeout(() => this.router.navigate(['/dashboard']), 1500);
      },
      error: (err) => {
        console.error(err);
        this.mensajeError = 'Error al guardar. Verifica que tengas permisos de administrador.';
      }
    });
  }
}