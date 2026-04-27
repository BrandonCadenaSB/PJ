import { Component, computed, input } from '@angular/core';
import { Tag } from 'primeng/tag';

/**
 * Átomo: Badge visual tipo lozenge para estados de registros.
 * Muestra "Aprobado" (verde) o "Rechazado" (rojo) usando PrimeNG Tag
 * con severity dinámica según el estado recibido.
 *
 * @example
 * <app-badge-estado [estado]="'aprobado'" />
 * <app-badge-estado [estado]="'rechazado'" />
 *
 * Valida: Requerimiento 9.6
 */
@Component({
  selector: 'app-badge-estado',
  imports: [Tag],
  templateUrl: './badge-estado.html',
  styleUrl: './badge-estado.scss',
})
export class BadgeEstado {
  /** Estado del registro: 'aprobado' o 'rechazado'. */
  readonly estado = input.required<'aprobado' | 'rechazado'>();

  /** Severity de PrimeNG Tag mapeada desde el estado. */
  protected readonly severity = computed<'success' | 'danger'>(() =>
    this.estado() === 'aprobado' ? 'success' : 'danger',
  );

  /** Texto visible del badge con primera letra en mayúscula. */
  protected readonly label = computed<string>(() =>
    this.estado() === 'aprobado' ? 'Aprobado' : 'Rechazado',
  );
}
