// app.config.ts — Configuración central de la aplicación Angular.
//
// En Angular 17+ con standalone components, app.config.ts reemplaza
// al AppModule. Aquí configuramos los "providers" globales de la app:
// router, http client, interceptores, etc.
//
// ApplicationConfig es el objeto que le pasamos a bootstrapApplication()
// en main.ts. Es el punto de partida de toda la configuración de Angular.

import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { jwtInterceptor } from './core/interceptors/jwt.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    // provideRouter() configura el sistema de rutas de Angular.
    // Le pasamos nuestro array de rutas definido en app.routes.ts.
    provideRouter(routes),

    // provideHttpClient() habilita HttpClient en toda la aplicación.
    // withInterceptors() registra nuestros interceptores funcionales.
    // El jwtInterceptor se ejecutará automáticamente en TODAS las peticiones HTTP.
    provideHttpClient(
      withInterceptors([jwtInterceptor])
    ),
  ],
};
