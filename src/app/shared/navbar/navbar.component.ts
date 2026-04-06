// navbar.component.ts — Componente de la barra de navegación.
//
// La navbar es un componente "shared" porque se reutiliza en todas las páginas.
// La carpeta /shared/ es la convención para componentes que no son "páginas"
// sino piezas de UI que se usan en múltiples lugares.

import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  // RouterLink: directiva para la navegación declarativa con routerLink=""
  // RouterLinkActive: agrega una clase CSS al link de la ruta activa
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  // AuthService es public para poder usarlo en el template (acceder a currentUser signal)
  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  logout(): void {
    // Primero limpiamos la sesión, luego navegamos al login.
    // El orden importa: si navegamos primero, el guard podría hacer una verificación
    // antes de que se limpie el token.
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
