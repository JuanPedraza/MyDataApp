import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReciboService {
  private apiUrl = `${environment.apiUrl}/recibos`;

  constructor(private http: HttpClient) {}

  getRecibos(filtros?: any): Observable<any> {
    let params = new HttpParams();
    if (filtros) {
      if (filtros.servicio) params = params.set('servicio', filtros.servicio);
      if (filtros.desde) params = params.set('desde', filtros.desde);
      if (filtros.hasta) params = params.set('hasta', filtros.hasta);
      if (filtros.page) params = params.set('page', filtros.page);
      if (filtros.limit) params = params.set('limit', filtros.limit);
    }
    return this.http.get<any>(this.apiUrl + '/', { params });
  }

  getEstadisticasDashboard(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}/estadisticas/dashboard`);
  }

  obtenerReciboPorId(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  crearRecibo(recibo: any): Observable<any> {
    return this.http.post<any>(this.apiUrl + '/', recibo);
  }

  actualizarRecibo(id: number, recibo: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, recibo);
  }

  borrarRecibo(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}