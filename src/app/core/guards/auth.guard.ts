// auth.guard.ts — Guard de autenticación para rutas protegidas.
//
// Un guard es una función que Angular ejecuta ANTES de navegar a una ruta.
// Si devuelve true: la navegación continúa.
// Si devuelve false o una UrlTree: la navegación se cancela (o se redirige).
//
// Piénsalo como el guardia de seguridad de las rutas:
//   ¿Tienes token? Puedes pasar.
//   ¿No tienes token? Vete a /login.
//
// Angular 15+ usa guards FUNCIONALES, más simples que las clases CanActivate.
// La diferencia:
//   Antes: clase que implementa CanActivate con método canActivate()
//   Ahora: función simple que retorna boolean | UrlTree
// Ambas formas funcionan, pero la funcional es más moderna y concisa.

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * authGuard — Guard funcional que protege rutas que requieren autenticación.
 *
 * Se usa en app.routes.ts así:
 *   { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] }
 */
export const authGuard: CanActivateFn = () => {
  // inject() fuera del constructor — disponible en guards y interceptores funcionales
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn()) {
    // Usuario autenticado: permite el acceso a la ruta
    return true;
  }

  // Usuario NO autenticado: redirige a /login.
  // createUrlTree() crea un objeto UrlTree que Angular entiende como "navega aquí".
  // Es mejor que router.navigate() porque integra con el sistema de navegación de Angular.
  return router.createUrlTree(['/login']);
};
