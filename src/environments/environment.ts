// environment.ts — Variables de entorno para DESARROLLO local.
//
// Este archivo es el que usa ng serve (desarrollo local).
// En producción (ng build --configuration production), Angular reemplaza este archivo
// con environment.prod.ts gracias a la configuración "fileReplacements" en angular.json.
//
// INSTRUCCION PARA EL ALUMNO:
// Cambia el valor de apiUrl por la URL de la API que te entregó el docente.
// Ejemplo: 'https://help-desk-api-xxxxx.onrender.com/api'

export const environment = {
  production: false,

  // URL base de la API backend.
  // En desarrollo: apunta a tu backend local o al de Render si no tienes local.
  // IMPORTANTE: No pongas el slash "/" al final de la URL.
  apiUrl: 'https://helpdesk-api-focc.onrender.com/api',
};
