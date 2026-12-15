import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlotlyModule } from 'angular-plotly.js';
import { RouterModule, Router } from '@angular/router';
import { ReciboService } from '../../services/recibo.service';
import { AuthService } from '../../services/auth.service';
import { NotificacionService } from '../../services/notificacion';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, PlotlyModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit {
  private reciboService = inject(ReciboService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private notificacionService = inject(NotificacionService);

  esAdmin: boolean = false;
  nombreUsuario: string = '';
  cargando: boolean = true;
  
  totalMesActual: number = 0;
  periodoActual: string = '';
  consumosMes: any = { luz: 0, agua: 0, gas: 0 };

  graficoTotal: any = { data: [], layout: {} };
  graficoConsumo: any = { data: [], layout: {} };
  graficoUnitario: any = { data: [], layout: {} };
  
  alertas: any[] = [];

  ngOnInit() {
    this.esAdmin = this.authService.isAdmin();
    this.nombreUsuario = this.authService.getUsername() || 'Usuario';
    this.cargarDatos();
  }

  cargarDatos() {
    this.cargando = true;
    this.reciboService.getEstadisticasDashboard().subscribe({
      next: (res) => {
        this.procesarRespuesta(res);
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar estadísticas', err);
        this.cargando = false;
        this.notificacionService.mostrar('No se pudo conectar con el servidor', 'is-danger');
      }
    });
  }

  procesarRespuesta(res: any) {
    this.periodoActual = res.kpis.periodo_actual;
    this.totalMesActual = res.kpis.total_mes_actual;
    this.consumosMes = res.kpis.consumos_mes;
    this.alertas = res.alertas;

    const meses: string[] = res.grafico_total.meses;
    const colores: any = { luz: '#F7D002', agua: '#EC0B43', gas: '#5B5F97', internet: '#B8B8D1' };

    const commonLayout = {
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      font: { color: '#a3a6b5', family: 'BlinkMacSystemFont, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' },
      xaxis: { type: 'category', gridcolor: 'rgba(255,255,255,0.03)', tickfont: { size: 12, color: '#ffffff' }, showgrid: false },
      yaxis: { gridcolor: 'rgba(255,255,255,0.05)', zerolinecolor: 'rgba(255,255,255,0.1)', tickfont: { size: 12, color: '#ffffff' } },
      margin: { t: 60, b: 40, l: 60, r: 20 },
      autosize: true,
      width: null,
      height: null,
      legend: { orientation: 'h', y: 1.15, x: 0, font: { size: 12, color: '#ffffff' }, bgcolor: 'rgba(0,0,0,0)' }
    };

    this.graficoTotal = {
      data: res.grafico_total.series.map((s: any) => ({
        x: meses, y: s.valores, name: s.servicio.toUpperCase(), type: 'bar',
        marker: { color: colores[s.servicio] || '#B8B8D1', line: { color: '#2a2a2a', width: 1 } }
      })),
      layout: { ...commonLayout, barmode: 'stack', title: 'Total Pagado por Mes', bargap: 0.4 }
    };

    this.graficoConsumo = {
      data: res.grafico_consumo.series.map((s: any) => ({
        x: meses, y: s.valores, type: 'scatter', mode: 'lines+markers',
        line: { shape: 'linear', width: 3, color: colores[s.servicio] },
        marker: { size: 8, color: colores[s.servicio], line: { color: '#fff', width: 2 } },
        name: s.servicio.toUpperCase(), connectgaps: false
      })),
      layout: { ...commonLayout, title: 'Consumo Mensual (kWh/m³)' }
    };

    this.graficoUnitario = {
      data: res.grafico_unitario.series.map((s: any) => ({
        x: meses, y: s.valores, type: 'scatter', mode: 'lines+markers',
        line: { shape: 'linear', width: 3, color: colores[s.servicio] },
        marker: { size: 8, color: colores[s.servicio], line: { color: '#fff', width: 2 } },
        name: s.servicio.toUpperCase(), connectgaps: false
      })),
      layout: { ...commonLayout, title: 'Variación del Valor Unitario' }
    };
  }

  cerrarSesion() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}