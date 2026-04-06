// jwt.interceptor.ts — Interceptor HTTP para agregar el token JWT.
//
// Un interceptor HTTP es como un "middleware" para las peticiones HTTP en Angular.
// Se ejecuta automáticamente ANTES de que cualquier petición salga de la app.
//
// SIN interceptor: cada servicio tendría que agregar el header manualmente:
//   this.http.get(url, { headers: { Authorization: `Bearer ${token}` } })
//
// CON interceptor: el header se agrega una sola vez aquí, automáticamente
// en TODAS las peticiones. Limpio y sin repetición de código.
//
// Angular 17+ usa interceptores FUNCIONALES (no clases), lo que los hace
// más simples y fáciles de entender para los estudiantes.

import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

/**
 * jwtInterceptor — Función interceptora que agrega el JWT a cada request.
 *
 * Parámetros:
 *   req  — La request HTTP original (solo lectura — las requests son inmutables)
 *   next — Función para pasar la request al siguiente eslabón de la cadena
 *
 * Retorna un Observable con la respuesta HTTP.
 */
export const jwtInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  // inject() es la forma de inyectar dependencias FUERA de clases en Angular 14+.
  // En interceptores funcionales, guards funcionales y resolvers funcionales
  // no podemos usar el constructor, así que usamos inject().
  const authService = inject(AuthService);
  const token = authService.getToken();

  // Si no hay token (usuario no logueado), dejamos la request pasar sin cambios.
  // Esto permite que el endpoint de login funcione sin autenticación.
  if (!token) {
    return next(req);
  }

  // Las requests HTTP son inmutables en Angular — no podemos modificar req directamente.
  // Debemos clonar la request y agregar los headers al clon.
  // req.clone() crea una copia con los cambios que especificemos.
  const authRequest = req.clone({
    headers: req.headers.set('Authorization', `Bearer ${token}`),
  });

  // Pasamos la request CLONADA (con el header) al siguiente handler.
  // next() devuelve un Observable que representa la respuesta HTTP.
  return next(authRequest);
};
