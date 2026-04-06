// user.model.ts — Definición del tipo User.
//
// En Angular/TypeScript SIEMPRE usamos interfaces para definir la forma de los datos.
// Ventajas:
//   1. El compilador te avisa si usas una propiedad que no existe
//   2. El autocompletado del editor funciona correctamente
//   3. Hace el código más legible y autodocumentado
//
// Recuerda: las interfaces son solo para TypeScript — en JavaScript compilado desaparecen.
// No generan ningún código extra, son 100% herramienta de desarrollo.

/**
 * User — Representa el usuario autenticado en la aplicación.
 * Contiene solo los datos que el backend devuelve en el payload del JWT y en /auth/me.
 * NO incluye la contraseña (nunca debe estar en el frontend).
 */
export interface User {
  id: number;
  name: string;
  email: string;
}

/**
 * LoginRequest — Datos que se envían al endpoint POST /auth/login.
 * Tip: tener un DTO (Data Transfer Object) separado hace más claro
 * qué datos viajan de Angular al servidor.
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * LoginResponse — Respuesta del endpoint POST /auth/login.
 * El token JWT que recibimos aquí es el que guardamos en localStorage
 * y enviamos en cada request posterior.
 */
export interface LoginResponse {
  success: boolean;
  token: string;
  user: User;
}
