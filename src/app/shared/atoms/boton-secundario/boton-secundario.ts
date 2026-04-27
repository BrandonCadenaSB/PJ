import { Component, input, output } from '@angular/core';

/**
 * Átomo: Botón secundario con estilo outline amarillo institucional.
 *
 * Usa la clase global `.btn-secondary` definida en `styles.scss`
 * que aplica outline `--color-accent`, fondo blanco, texto `--color-primary`
 * y border-radius 20px.
 *
 * @example
 * <app-boton-secundario label="Ver más" (clicked)="onAction()" />
 * <app-boton-secundario label="Cancelar" [disabled]="isProcessing()" (clicked)="onCancel()" />
 *
 * Validates: Requirement 11.5
 */
@Component({
  selector: 'app-boton-secundario',
  standalone: true,
  templateUrl: './boton-secundario.html',
  styleUrl: './boton-secundario.scss',
})
export class BotonSecundario {
  /** Texto visible del botón. */
  readonly label = input.required<string>();

  /** Indica si el botón está deshabilitado. */
  readonly disabled = input(false);

  /** Etiqueta ARIA opcional para accesibilidad (botones con contexto adicional). */
  readonly ariaLabel = input<string | undefined>(undefined);

  /** Evento emitido al hacer clic en el botón. */
  readonly clicked = output<void>();

  /** Maneja el clic del botón y emite el evento. */
  protected onClick(): void {
    this.clicked.emit();
  }
}
