// dashboard.component.ts — Componente del panel principal.
//
// El dashboard muestra un resumen del estado de los tickets del usuario.
// Aquí ponemos en práctica:
//   1. Llamadas a múltiples servicios (auth + tickets)
//   2. Computar estadísticas desde los datos
//   3. El ciclo de vida ngOnInit (cargar datos al iniciar)
//   4. Signals para el usuario actual

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TicketService } from '../../core/services/ticket.service';
import { Ticket, TicketStatus } from '../../models/ticket.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  // Los tickets del usuario — se cargan en ngOnInit
  tickets: Ticket[] = [];

  // Estados del componente
  isLoading = true;
  errorMessage = '';

  // Estadísticas calculadas desde los tickets
  totalTickets = 0;
  openTickets = 0;
  inProgressTickets = 0;
  closedTickets = 0;

  constructor(
    // AuthService es public porque lo usamos en el template
    public authService: AuthService,
    private ticketService: TicketService
  ) {}

  // ngOnInit es el lugar correcto para cargar datos.
  // Se ejecuta UNA VEZ después de que Angular inicializa el componente.
  // NUNCA pongas llamadas HTTP en el constructor — el constructor es solo para inyección.
  ngOnInit(): void {
    this.loadTickets();
  }

  private loadTickets(): void {
    this.isLoading = true;

    this.ticketService.getAll().subscribe({
      next: (tickets) => {
        this.tickets = tickets;
        this.calculateStats();
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Error al cargar los tickets';
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  /**
   * calculateStats — Calcula las estadísticas de tickets.
   * Usamos filter() para contar por estado — clara y funcional.
   */
  private calculateStats(): void {
    this.totalTickets = this.tickets.length;

    // filter() devuelve un nuevo array con los elementos que cumplen la condición.
    // length sobre ese array nos da el conteo.
    this.openTickets = this.tickets.filter(
      (t) => t.status === TicketStatus.OPEN
    ).length;

    this.inProgressTickets = this.tickets.filter(
      (t) => t.status === TicketStatus.IN_PROGRESS
    ).length;

    this.closedTickets = this.tickets.filter(
      (t) => t.status === TicketStatus.CLOSED
    ).length;
  }
}
