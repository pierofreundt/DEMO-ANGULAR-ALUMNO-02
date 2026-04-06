// ticket.model.ts — Definición de tipos para tickets.
//
// Centralizamos todos los tipos relacionados con tickets en un solo archivo.
// Esto facilita mantenerlos actualizados cuando el backend cambia.
//
// Ojo: estos tipos deben reflejar EXACTAMENTE lo que el backend devuelve.
// Si el backend cambia un campo, hay que actualizarlo aquí también.

/**
 * Enums para los valores fijos del ticket.
 *
 * ¿Por qué usamos enum y no string directamente?
 * Con enum, el editor te autocompleta los valores y el compilador te avisa
 * si escribes 'ABIERTO' en lugar de 'OPEN'. Mucho más seguro.
 */
export enum TicketStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  CLOSED = 'CLOSED',
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

/**
 * Ticket — Representa un ticket completo tal como lo devuelve el backend.
 * Todos los campos son requeridos excepto 'user' que es opcional
 * porque no todos los endpoints lo incluyen en el SELECT.
 */
export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: Priority;
  createdAt: string;  // Las fechas vienen como string ISO desde la API — Date en TS, string en JSON
  updatedAt: string;
  userId: number;
  user?: {            // Opcional: solo viene cuando el endpoint hace include del usuario
    name: string;
    email: string;
  };
}

/**
 * CreateTicketDto — Datos necesarios para crear un ticket.
 * "Dto" = Data Transfer Object — datos que viajan del frontend al backend.
 *
 * Nota: NO incluye userId (el backend lo extrae del JWT),
 * ni status (siempre empieza en OPEN),
 * ni createdAt/updatedAt (los pone la BD automáticamente).
 */
export interface CreateTicketDto {
  title: string;
  description: string;
  priority: Priority;
}

/**
 * UpdateTicketDto — Datos para actualizar un ticket.
 * Todos los campos son opcionales (?) porque podemos actualizar
 * solo algunos campos sin enviar todos.
 */
export interface UpdateTicketDto {
  title?: string;
  description?: string;
  priority?: Priority;
  status?: TicketStatus;
}

/**
 * ApiResponse — Envoltura genérica de las respuestas del backend.
 * Nuestro backend siempre devuelve { success, data, message }.
 * Usar genéricos <T> nos permite tipar el campo 'data' correctamente.
 *
 * Ejemplo de uso:
 *   http.get<ApiResponse<Ticket[]>>('/api/tickets')
 *   // Ahora TypeScript sabe que response.data es Ticket[]
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  total?: number;
}
