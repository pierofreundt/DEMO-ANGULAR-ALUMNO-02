// app.routes.ts — Definición de todas las rutas de la aplicación.
//
// En Angular 17+ con standalone components, las rutas se definen en un arreglo
// de tipo Routes y se pasan a provideRouter() en app.config.ts.
// Ya no necesitamos un RouterModule con forRoot() — más simple y directo.
//
// Conceptos clave de rutas en Angular:
//   - path: el segmento de URL (sin el slash inicial)
//   - component: el componente standalone que se renderiza
//   - canActivate: guards que se ejecutan antes de renderizar el componente
//   - redirectTo: redirige a otra ruta en lugar de renderizar un componente
//   - pathMatch: 'full' = la URL completa debe coincidir, 'prefix' = solo el inicio

import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { TicketListComponent } from './pages/ticket-list/ticket-list.component';
import { TicketCreateComponent } from './pages/ticket-create/ticket-create.component';
import { TicketEditComponent } from './pages/ticket-edit/ticket-edit.component';
import { TicketDetailComponent } from './pages/ticket-detail/ticket-detail.component';

export const routes: Routes = [
  // Ruta pública — no necesita authGuard porque es donde el usuario inicia sesión
  { path: 'login', component: LoginComponent },

  // Rutas protegidas — authGuard verifica que haya un token antes de renderizar
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'tickets', component: TicketListComponent, canActivate: [authGuard] },

  // Ojo con el orden: la ruta 'tickets/new' DEBE ir ANTES de 'tickets/:id'.
  // Si 'tickets/:id' fuera primero, Angular interpretaría "new" como un id = "new"
  // y trataría de buscar un ticket con id "new" — que no existe.
  { path: 'tickets/new', component: TicketCreateComponent, canActivate: [authGuard] },
  { path: 'tickets/:id', component: TicketDetailComponent, canActivate: [authGuard] },
  { path: 'tickets/:id/edit', component: TicketEditComponent, canActivate: [authGuard] },

  // Ruta raíz — redirige al dashboard si el usuario está logueado, el guard lo redirige a login si no
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },

  // Wildcard — cualquier ruta que no coincida con las anteriores, va al dashboard
  // Pon siempre el wildcard AL FINAL — Angular evalúa las rutas en orden
  { path: '**', redirectTo: '/dashboard' },
];
