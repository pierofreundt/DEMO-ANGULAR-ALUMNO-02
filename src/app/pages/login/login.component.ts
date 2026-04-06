// login.component.ts — Componente de la pantalla de inicio de sesión.
//
// Este componente usa Reactive Forms — el enfoque recomendado para formularios
// en Angular cuando necesitamos validaciones, acceso programático a los valores,
// y control del estado del formulario.
//
// Reactive Forms vs Template-driven Forms:
//   Reactive: el formulario se define en el TypeScript (más control, recomendado)
//   Template-driven: el formulario se define en el HTML con [(ngModel)] (más simple)
//
// Para el taller usamos Reactive Forms porque es lo que se usa en proyectos reales.

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  // ReactiveFormsModule: necesario para usar formGroup, formControlName en el template
  // CommonModule: incluye NgIf, NgFor, NgClass y otros — conveniente para standalone
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  // FormGroup contiene todos los controles del formulario.
  // FormBuilder es un helper que hace la sintaxis más corta.
  loginForm: FormGroup;

  // Variables de estado del componente
  isLoading = false;    // true mientras espera respuesta del servidor
  errorMessage = '';    // mensaje de error si el login falla

  constructor(
    // FormBuilder crea FormGroups y FormControls de forma declarativa
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    // Definimos el formulario con sus controles y validaciones.
    // Validators.required: el campo no puede estar vacío
    // Validators.email: el campo debe tener formato de email válido
    // Validators.minLength(6): mínimo 6 caracteres
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  /**
   * onSubmit — Se llama cuando el usuario envía el formulario.
   *
   * Flujo:
   *   1. Verificar que el formulario es válido
   *   2. Mostrar loading
   *   3. Llamar al servicio de autenticación
   *   4. Si funciona: navegar al dashboard
   *   5. Si falla: mostrar mensaje de error
   */
  onSubmit(): void {
    // Si el formulario tiene errores de validación, no continuamos.
    // El template mostrará los mensajes de error correspondientes.
    if (this.loginForm.invalid) {
      // markAllAsTouched() hace que todos los campos muestren sus errores de validación,
      // incluso si el usuario no los tocó. Útil cuando el usuario hace click en Submit
      // sin completar el formulario.
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { email, password } = this.loginForm.value;

    // subscribe() se ejecuta cuando el Observable completa (respuesta del servidor).
    // next: se ejecuta con los datos cuando la petición es exitosa
    // error: se ejecuta si hay un error HTTP (4xx, 5xx, o de red)
    this.authService.login(email, password).subscribe({
      next: () => {
        // Login exitoso: navegamos al dashboard
        // No necesitamos los datos de la respuesta aquí — el servicio ya los guardó
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        // err.error.message viene del backend cuando lanzamos AppError
        // Si no hay mensaje específico, mostramos uno genérico
        this.errorMessage =
          err.error?.message || 'Error al iniciar sesión. Intenta nuevamente.';
        this.isLoading = false;
      },
    });
  }

  // Helpers para acceder a los controles del formulario desde el template.
  // Esto es más limpio que escribir loginForm.get('email') en el HTML.
  get emailControl() {
    return this.loginForm.get('email');
  }

  get passwordControl() {
    return this.loginForm.get('password');
  }
}
