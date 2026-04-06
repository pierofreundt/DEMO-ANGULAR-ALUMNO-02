// ticket-create.component.ts — Formulario para crear un nuevo ticket.
//
// Este componente demuestra el patrón estándar de formulario en Angular:
//   1. Crear el FormGroup con FormBuilder
//   2. Definir validaciones en TypeScript (no en el HTML)
//   3. Manejar el submit con onSubmit()
//   4. Navegar después de una operación exitosa

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TicketService } from '../../core/services/ticket.service';
import { Priority } from '../../models/ticket.model';

@Component({
  selector: 'app-ticket-create',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './ticket-create.component.html',
})
export class TicketCreateComponent {
  ticketForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  // Exponemos el enum Priority para usarlo en el template (en el select de opciones)
  Priority = Priority;

  constructor(
    private fb: FormBuilder,
    private ticketService: TicketService,
    private router: Router
  ) {
    this.ticketForm = this.fb.group({
      // El title es obligatorio y debe tener entre 5 y 100 caracteres
      title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],

      // La description es obligatoria, mínimo 10 caracteres
      description: ['', [Validators.required, Validators.minLength(10)]],

      // La prioridad tiene un valor por defecto 'MEDIUM' y es requerida
      priority: [Priority.MEDIUM, Validators.required],
    });
  }

  onSubmit(): void {
    if (this.ticketForm.invalid) {
      this.ticketForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { title, description, priority } = this.ticketForm.value;

    this.ticketService.create({ title, description, priority }).subscribe({
      next: (ticket) => {
        // Ticket creado exitosamente: navegamos al detalle del ticket recién creado.
        // Esto confirma visualmente al usuario que se creó correctamente.
        this.router.navigate(['/tickets', ticket.id]);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Error al crear el ticket. Intenta nuevamente.';
        this.isLoading = false;
      },
    });
  }

  // Helpers para el template
  get titleControl() { return this.ticketForm.get('title'); }
  get descriptionControl() { return this.ticketForm.get('description'); }
  get priorityControl() { return this.ticketForm.get('priority'); }
}
