import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class RegistroComponent {
  username = '';
  password = '';
  confirmPassword = '';
  mensajeError = '';
  mensajeExito = '';

  constructor(private authService: AuthService, private router: Router) {}

  registrar() {
    this.mensajeError = '';
    this.mensajeExito = '';

    // Validaciones
    if (!this.username || !this.password) {
      this.mensajeError = 'Por favor, llena todos los campos.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.mensajeError = 'Las contraseñas no coinciden.';
      return;
    }

    this.authService.registrar(this.username, this.password).subscribe({
      next: (res) => {
        this.mensajeExito = '¡Cuenta creada con éxito! Redirigiendo al login...';
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err) => {
        // Si el backend responde con un error (ej. el usuario ya existe)
        this.mensajeError = err.error.detail || 'Error al crear la cuenta.';
      }
    });
  }
}