// environment.prod.ts — Variables de entorno para PRODUCCIÓN.
//
// Angular usa este archivo automáticamente cuando compilas con --configuration production.
// En Vercel, el build command es "ng build --configuration production", así que
// este archivo es el que se usa en la app desplegada.
//
// INSTRUCCION PARA EL DOCENTE:
// Cambia la apiUrl por la URL real de tu backend en Render antes de hacer push.

export const environment = {
  production: true,

  // En producción, apuntamos a la URL del backend desplegado en Render.
  // Cambia esto por la URL real de tu backend.
  apiUrl: 'https://helpdesk-api-focc.onrender.com/api',
};
