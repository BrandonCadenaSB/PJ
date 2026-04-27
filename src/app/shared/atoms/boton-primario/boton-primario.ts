import { Component, input, output } from '@angular/core';

/**
 * Átomo: Botón CTA primario con estilo amarillo institucional.
 *
 * Usa la clase global `.btn-primary` definida en `styles.scss`
 * que aplica fondo `--color-accent`, border-radius 20px y texto `--color-primary`.
 *
 * @example
 * <app-boton-primario label="Buscar" (clicked)="onBuscar()" />
 * <app-boton-primario label="Pagar" [disabled]="!haySeleccion()" (clicked)="onPagar()" />
 *
 * Validates: Requirement 11.5
 */
@Component({
  selector: 'app-boton-primario',
  standalone: true,
  templateUrl: './boton-primario.html',
  styleUrl: './boton-primario.scss',
})
export class BotonPrimario {
  /** Texto visible del botón. */
  readonly label = input.required<string>();

  /** Indica si el botón está deshabilitado. */
  readonly disabled = input(false);

  /** Etiqueta ARIA opcional para accesibilidad (botones con contexto adicional). */
  readonly ariaLabel = input<string | undefined>(undefined);

  /** Evento emitido al hacer clic en el botón. */
  readonly clicked = output<void>();

  /** Maneja el clic del botón y emite el evento `clicked`. */
  protected onClick(): void {
    this.clicked.emit();
  }
}
