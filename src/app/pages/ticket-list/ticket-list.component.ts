// ticket-list.component.ts — Listado de todos los tickets del usuario.
//
// Este componente muestra la lista completa y permite:
//   - Ver cada ticket (link al detalle)
//   - Editar cada ticket (link al formulario de edición)
//   - Eliminar tickets (con confirmación)
//   - Crear un nuevo ticket (link al formulario de creación)

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TicketService } from '../../core/services/ticket.service';
import { Ticket } from '../../models/ticket.model';

@Component({
  selector: 'app-ticket-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './ticket-list.component.html',
})
export class TicketListComponent implements OnInit {
  tickets: Ticket[] = [];
  isLoading = true;
  errorMessage = '';

  // Para el feedback visual al eliminar
  deletingId: number | null = null;

  constructor(private ticketService: TicketService) {}

  ngOnInit(): void {
    this.loadTickets();
  }

  loadTickets(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.ticketService.getAll().subscribe({
      next: (tickets) => {
        this.tickets = tickets;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Error al cargar los tickets. Intenta recargar la página.';
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  /**
   * deleteTicket — Elimina un ticket tras confirmación del usuario.
   *
   * confirm() es la forma más simple de pedir confirmación.
   * En un proyecto real usarías un modal personalizado, pero para el taller
   * confirm() es suficiente y más didáctico.
   */
  deleteTicket(id: number): void {
    const confirmado = confirm(
      '¿Estás seguro de que deseas eliminar este ticket? Esta acción no se puede deshacer.'
    );

    if (!confirmado) return;

    // Guardamos el ID que se está eliminando para mostrar estado de carga en ese botón
    this.deletingId = id;

    this.ticketService.delete(id).subscribe({
      next: () => {
        // Eliminamos el ticket del array local sin necesidad de recargar desde el servidor.
        // filter() devuelve un nuevo array sin el elemento eliminado.
        this.tickets = this.tickets.filter((t) => t.id !== id);
        this.deletingId = null;
      },
      error: (err) => {
        this.errorMessage = 'Error al eliminar el ticket. Intenta nuevamente.';
        console.error(err);
        this.deletingId = null;
      },
    });
  }

  /**
   * getStatusLabel — Convierte el enum a texto legible en español.
   * Centralizar estas conversiones en el componente evita repetir la lógica en el template.
   */
  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      OPEN: 'Abierto',
      IN_PROGRESS: 'En Progreso',
      CLOSED: 'Cerrado',
    };
    return labels[status] ?? status;
  }

  getPriorityLabel(priority: string): string {
    const labels: Record<string, string> = {
      LOW: 'Baja',
      MEDIUM: 'Media',
      HIGH: 'Alta',
    };
    return labels[priority] ?? priority;
  }
}
