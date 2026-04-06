// main.ts — Punto de entrada de la aplicación Angular.
//
// Este es el primer archivo que se ejecuta cuando Angular inicia.
// Su única responsabilidad: arrancar (bootstrap) la aplicación.
//
// bootstrapApplication() inicia Angular con:
//   1. AppComponent — el componente raíz que se monta en <app-root> del index.html
//   2. appConfig — la configuración con providers (router, http, interceptores)
//
// Nota: en versiones anteriores de Angular (antes de v15), esto se hacía con
// platformBrowserDynamic().bootstrapModule(AppModule) — más verboso y complejo.
// El nuevo enfoque standalone es mucho más limpio.

import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig).catch((err) =>
  console.error('Error al iniciar la aplicación:', err)
);
