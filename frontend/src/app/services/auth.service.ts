import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private tokenKey = 'access_token';
  private rolKey = 'user_rol';

  constructor(private http: HttpClient) {}

  login(username: string, password: string): Observable<any> {
    // FastAPI con OAuth2PasswordRequestForm espera application/x-www-form-urlencoded
    const body = new HttpParams()
      .set('username', username)
      .set('password', password);

    return this.http.post<any>(`${this.apiUrl}/login`, body.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    }).pipe(
      tap(response => {
        localStorage.setItem(this.tokenKey, response.access_token);
        localStorage.setItem(this.rolKey, response.rol);
        localStorage.setItem('username', username);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.rolKey);
    localStorage.removeItem('username');
  }

    // ... métodos existentes (login, logout, etc.)

  registrar(username: string, password: string): Observable<any> {
    // FastAPI espera un JSON con username y password
    const body = { username, password };
    return this.http.post<any>(`${this.apiUrl}/registro`, body);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getRol(): string | null {
    return localStorage.getItem(this.rolKey);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  isAdmin(): boolean {
    return this.getRol() === 'admin';
  }

    getUsername(): string | null {
    return localStorage.getItem('username');
  }
}