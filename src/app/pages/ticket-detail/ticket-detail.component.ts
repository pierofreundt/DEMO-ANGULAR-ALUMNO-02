// ticket-detail.component.ts — Vista de detalle de un ticket específico.
//
// Este componente muestra toda la información de un ticket y permite
// navegar a la edición o volver a la lista.
//
// Conceptos demostrados:
//   - Leer parámetros de URL con ActivatedRoute
//   - Mostrar datos de la API con interpolación {{ }}
//   - Pipes para formatear fechas (date pipe)
//   - Binding de clases dinámicas ([class.xxx])

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TicketService } from '../../core/services/ticket.service';
import { Ticket, TicketStatus } from '../../models/ticket.model';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './ticket-detail.component.html',
})
export class TicketDetailComponent implements OnInit {
  // ticket puede ser null mientras carga o si no se encontró
  ticket: Ticket | null = null;
  isLoading = true;
  errorMessage = '';

  ticketId!: number;

  // Exponemos el enum para usarlo en el template (comparaciones)
  TicketStatus = TicketStatus;

  constructor(
    private ticketService: TicketService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');

    if (!idParam) {
      this.router.navigate(['/tickets']);
      return;
    }

    this.ticketId = parseInt(idParam, 10);
    this.loadTicket();
  }

  private loadTicket(): void {
    this.ticketService.getOne(this.ticketId).subscribe({
      next: (ticket) => {
        this.ticket = ticket;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Ticket no encontrado o no tienes permiso para verlo.';
        this.isLoading = false;
      },
    });
  }

  // Convertir status a etiqueta legible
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
