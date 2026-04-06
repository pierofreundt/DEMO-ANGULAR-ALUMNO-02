// ticket-edit.component.ts — Formulario para editar un ticket existente.
//
// Este componente es similar a ticket-create pero con dos diferencias clave:
//   1. Primero carga el ticket existente del servidor (ngOnInit)
//   2. Precarga el formulario con los datos del ticket (form.patchValue)
//
// Concepto importante: ActivatedRoute
//   Cuando navegamos a /tickets/5/edit, ActivatedRoute nos da acceso al parámetro
//   "5" a través de route.snapshot.paramMap.get('id').
//   Sin ActivatedRoute, no sabríamos qué ticket editar.

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TicketService } from '../../core/services/ticket.service';
import { Priority, TicketStatus } from '../../models/ticket.model';

@Component({
  selector: 'app-ticket-edit',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './ticket-edit.component.html',
})
export class TicketEditComponent implements OnInit {
  ticketForm: FormGroup;
  isLoading = true;       // Empieza en true porque cargamos el ticket al inicio
  isSaving = false;       // true solo mientras se guarda
  errorMessage = '';

  // Guardamos el ID del ticket para usarlo en el PUT
  ticketId!: number;

  // Exponemos los enums para el template
  Priority = Priority;
  TicketStatus = TicketStatus;

  constructor(
    private fb: FormBuilder,
    private ticketService: TicketService,
    private router: Router,
    // ActivatedRoute nos da información sobre la ruta activa, incluyendo los parámetros de URL
    private route: ActivatedRoute
  ) {
    // Inicializamos el formulario vacío — se llenará en ngOnInit con los datos del ticket
    this.ticketForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      priority: [Priority.MEDIUM, Validators.required],
      status: [TicketStatus.OPEN, Validators.required],
    });
  }

  ngOnInit(): void {
    // Leemos el parámetro :id de la URL
    // route.snapshot.paramMap es la forma síncrona de leer params — suficiente para este caso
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
        // patchValue() llena el formulario con los datos del ticket.
        // A diferencia de setValue() que requiere TODOS los campos,
        // patchValue() permite actualizar solo algunos campos.
        this.ticketForm.patchValue({
          title: ticket.title,
          description: ticket.description,
          priority: ticket.priority,
          status: ticket.status,
        });
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'No se pudo cargar el ticket. Puede que no exista o no te pertenezca.';
        this.isLoading = false;
      },
    });
  }

  onSubmit(): void {
    if (this.ticketForm.invalid) {
      this.ticketForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    const { title, description, priority, status } = this.ticketForm.value;

    this.ticketService.update(this.ticketId, { title, description, priority, status }).subscribe({
      next: () => {
        // Después de guardar, navegamos al detalle del ticket para mostrar los cambios
        this.router.navigate(['/tickets', this.ticketId]);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Error al actualizar el ticket.';
        this.isSaving = false;
      },
    });
  }

  // Helpers para el template
  get titleControl() { return this.ticketForm.get('title'); }
  get descriptionControl() { return this.ticketForm.get('description'); }
  get priorityControl() { return this.ticketForm.get('priority'); }
  get statusControl() { return this.ticketForm.get('status'); }
}
