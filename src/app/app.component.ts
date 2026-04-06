// app.component.ts — Componente raíz de la aplicación.
//
// Este componente es el "contenedor" de toda la app.
// Su template tiene dos partes:
//   1. <app-navbar> — la barra de navegación (solo visible si hay sesión)
//   2. <router-outlet> — donde Angular renderiza el componente de la ruta activa
//
// <router-outlet> es como un "hueco" que Angular llena con el componente
// que corresponde a la URL actual. Cuando navegas de /dashboard a /tickets,
// Angular reemplaza el contenido del router-outlet sin recargar la página.

import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar/navbar.component';
import { AuthService } from './core/services/auth.service';

// standalone: true = este componente no pertenece a ningún NgModule.
// Angular 17+ hace esto por defecto para nuevos proyectos.
@Component({
  selector: 'app-root',
  standalone: true,
  // imports: los componentes y directivas usados en el template deben declararse aquí.
  // En standalone components, esto reemplaza a declarations en NgModule.
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <!-- Mostramos el navbar solo si el usuario está logueado -->
    <!-- @if es la nueva sintaxis de control de flujo de Angular 17+ (reemplaza *ngIf) -->
    @if (authService.isLoggedIn()) {
      <app-navbar />
    }

    <!-- router-outlet es donde se renderiza la página activa según la URL -->
    <router-outlet />
  `,
})
export class AppComponent {
  // Inyectamos AuthService para verificar si hay sesión activa.
  // Lo declaramos como public para poder usarlo en el template.
  constructor(public authService: AuthService) {}
}
