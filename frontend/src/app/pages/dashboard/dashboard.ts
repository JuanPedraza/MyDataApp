import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlotlyModule } from 'angular-plotly.js';
import { RouterModule, Router } from '@angular/router';
import { ReciboService } from '../../services/recibo.service';
import { AuthService } from '../../services/auth.service';
import { AlertaService } from '../../services/alerta';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, PlotlyModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit {
  esAdmin: boolean = false;
  nombreUsuario: string = '';
  
  totalMesActual: number = 0;
  periodoActual: string = '';
  consumosMes: any = { luz: 0, agua: 0, gas: 0 };

  graficoTotal: any = { data: [], layout: {} };
  graficoConsumo: any = { data: [], layout: {} };
  graficoUnitario: any = { data: [], layout: {} };
  
  alertas: any[] = [];

  constructor(
    private reciboService: ReciboService,
    private authService: AuthService,
    private alertaService: AlertaService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.esAdmin = this.authService.isAdmin();
    this.nombreUsuario = this.authService.getUsername() || 'Usuario';
    this.cargarDatos();
    this.cargarAlertas();
  }

  cargarDatos() {
    this.reciboService.getRecibos({ limit: 100 }).subscribe({
      next: (res) => {
        this.procesarDatos(res.data);
        this.cdr.detectChanges();
      },
      error: (err) => alert('⚠️ No se pudo conectar con el servidor.')
    });
  }

  cargarAlertas() {
    this.alertaService.getAlertas().subscribe({
      next: (res) => {
        this.alertas = res;
        this.cdr.detectChanges();
      }
    });
  }

  procesarDatos(recibos: any[]) {
    const mesesSet = new Set<string>();
    const totales: any = {};
    const consumos: any = { luz: {}, agua: {}, gas: {} };
    const unitarios: any = { luz: {}, agua: {}, gas: {} };

    let ultimoPeriodo = '';

    recibos.forEach((r: any) => {
      mesesSet.add(r.periodo);
      
      if (!totales[r.periodo]) totales[r.periodo] = 0;
      totales[r.periodo] += r.valor_total;

      if (r.consumo && r.servicio !== 'internet') consumos[r.servicio][r.periodo] = r.consumo;
      if (r.valor_unitario && r.servicio !== 'internet') unitarios[r.servicio][r.periodo] = r.valor_unitario;

      if (r.periodo > ultimoPeriodo) ultimoPeriodo = r.periodo;
    });

    // KPIs
    this.periodoActual = ultimoPeriodo;
    this.totalMesActual = totales[ultimoPeriodo] || 0;
    
    recibos.forEach(r => {
      if (r.periodo === ultimoPeriodo && r.servicio !== 'internet') {
        this.consumosMes[r.servicio] = r.consumo;
      }
    });

    const meses = Array.from(mesesSet).sort();
    const colores: any = { luz: '#F7D002', agua: '#EC0B43', gas: '#5B5F97', internet: '#B8B8D1' };

        const commonLayout = {
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      font: { color: '#a3a6b5', family: 'BlinkMacSystemFont, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' },
      xaxis: { 
        type: 'category', 
        gridcolor: 'rgba(255,255,255,0.03)', 
        tickfont: { size: 12, color: '#ffffff' },
        showgrid: false
      },
      yaxis: { 
        gridcolor: 'rgba(255,255,255,0.05)', 
        zerolinecolor: 'rgba(255,255,255,0.1)',
        tickfont: { size: 12, color: '#ffffff' }
      },
      margin: { t: 60, b: 40, l: 60, r: 20 }, 
      autosize: true,
      width: null,
      height: null,
      legend: { 
        orientation: 'h', 
        y: 1.15, // Subimos la leyenda un poco
        x: 0, 
        font: { size: 12, color: '#ffffff' },
        bgcolor: 'rgba(0,0,0,0)'
      }
    };

    // 1. Gráfico de Total (Barras Apiladas)
    const dataBarras: any[] = [];
    ['luz', 'agua', 'gas', 'internet'].forEach(serv => {
      const valoresServicio = meses.map(m => {
        const r = recibos.find(x => x.periodo === m && x.servicio === serv);
        return r ? r.valor_total : 0;
      });
      
      dataBarras.push({
        x: meses,
        y: valoresServicio,
        name: serv.toUpperCase(),
        type: 'bar',
        marker: { color: colores[serv], line: { color: '#2a2a2a', width: 1 } }
      });
    });

    this.graficoTotal = {
      data: dataBarras,
      layout: { ...commonLayout, barmode: 'stack', title: 'Total Pagado por Mes', bargap: 0.4 }
    };

    // 2. Gráfico de Consumo (Sin relleno para evitar aplanamiento, líneas más gruesas)
    this.graficoConsumo = {
      data: ['luz', 'agua', 'gas'].map(s => ({
        x: meses,
        y: meses.map(m => consumos[s][m] || null),
        type: 'scatter',
        mode: 'lines+markers',
        line: { shape: 'linear', width: 4, color: colores[s] },
        marker: { size: 8, color: colores[s], line: { color: '#fff', width: 2 } },
        name: s.toUpperCase(),
        connectgaps: false // No une puntos si falta un mes
      })),
      layout: { ...commonLayout, title: 'Consumo Mensual (kWh/m³)' }
    };

    // 3. Gráfico de Valor Unitario
    this.graficoUnitario = {
      data: ['luz', 'agua', 'gas'].map(s => ({
        x: meses,
        y: meses.map(m => unitarios[s][m] || null),
        type: 'scatter',
        mode: 'lines+markers',
        line: { shape: 'linear', width: 4, color: colores[s] },
        marker: { size: 8, color: colores[s], line: { color: '#fff', width: 2 } },
        name: s.toUpperCase(),
        connectgaps: false
      })),
      layout: { ...commonLayout, title: 'Variación del Valor Unitario' }
    };
  }

  cerrarSesion() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}