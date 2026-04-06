// ticket.service.ts — Servicio para operaciones CRUD de tickets.
//
// Este servicio centraliza todas las llamadas HTTP relacionadas con tickets.
// Los componentes NO hacen llamadas HTTP directamente — todo pasa por aquí.
//
// Ventajas de esta separación:
//   1. Si cambia la URL de la API, solo cambiamos este archivo
//   2. Podemos reutilizar el mismo método en diferentes componentes
//   3. Más fácil de testear — puedes mock-ear el servicio en los tests
//   4. Los componentes son más limpios y legibles

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  Ticket,
  CreateTicketDto,
  UpdateTicketDto,
  TicketStatus,
  ApiResponse,
} from '../../models/ticket.model';

@Injectable({
  providedIn: 'root',
})
export class TicketService {
  private readonly apiUrl = environment.apiUrl;

  // La URL base de los tickets — la construimos una sola vez aquí
  private get ticketsUrl(): string {
    return `${this.apiUrl}/tickets`;
  }

  constructor(private http: HttpClient) {}

  /**
   * getAll — Obtiene todos los tickets del usuario autenticado.
   *
   * El interceptor JWT agrega automáticamente el header Authorization,
   * así que no necesitamos agregar nada extra aquí.
   *
   * map() transforma la respuesta para que el componente reciba
   * directamente el array de tickets, no el objeto completo { success, data }.
   */
  getAll(): Observable<Ticket[]> {
    return this.http
      .get<ApiResponse<Ticket[]>>(this.ticketsUrl)
      .pipe(map((response) => response.data ?? []));
    // ?? [] es el operador nullish coalescing: si response.data es null/undefined, devuelve []
  }

  /**
   * getOne — Obtiene un ticket específico por ID.
   *
   * @param id - ID del ticket a obtener
   */
  getOne(id: number): Observable<Ticket> {
    return this.http
      .get<ApiResponse<Ticket>>(`${this.ticketsUrl}/${id}`)
      .pipe(map((response) => response.data as Ticket));
  }

  /**
   * create — Crea un nuevo ticket.
   *
   * @param data - Datos del ticket: { title, description, priority }
   * El backend agrega el userId automáticamente desde el JWT.
   */
  create(data: CreateTicketDto): Observable<Ticket> {
    return this.http
      .post<ApiResponse<Ticket>>(this.ticketsUrl, data)
      .pipe(map((response) => response.data as Ticket));
  }

  /**
   * update — Actualiza un ticket completo (PUT).
   * Envía todos los campos, no solo los que cambiaron.
   *
   * @param id - ID del ticket
   * @param data - Campos a actualizar
   */
  update(id: number, data: UpdateTicketDto): Observable<Ticket> {
    return this.http
      .put<ApiResponse<Ticket>>(`${this.ticketsUrl}/${id}`, data)
      .pipe(map((response) => response.data as Ticket));
  }

  /**
   * updateStatus — Actualiza SOLO el estado del ticket (PATCH).
   * Más eficiente que update() cuando solo cambiamos el estado.
   *
   * @param id - ID del ticket
   * @param status - Nuevo estado: TicketStatus.OPEN | IN_PROGRESS | CLOSED
   */
  updateStatus(id: number, status: TicketStatus): Observable<Ticket> {
    return this.http
      .patch<ApiResponse<Ticket>>(`${this.ticketsUrl}/${id}/status`, { status })
      .pipe(map((response) => response.data as Ticket));
  }

  /**
   * delete — Elimina un ticket.
   *
   * @param id - ID del ticket a eliminar
   * Devolvemos Observable<void> porque no necesitamos los datos del ticket eliminado.
   */
  delete(id: number): Observable<void> {
    return this.http
      .delete<ApiResponse<void>>(`${this.ticketsUrl}/${id}`)
      .pipe(map(() => void 0));
  }
}
