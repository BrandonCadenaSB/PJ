import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { BotonSecundario } from '../../atoms/boton-secundario/boton-secundario';

/**
 * Molécula: Tarjeta de acceso rápido a módulos del portal.
 *
 * Muestra un ícono, título, descripción y un botón CTA secundario
 * que navega a la ruta indicada al hacer clic.
 *
 * @example
 * <app-card-acceso
 *   titulo="Cartera"
 *   descripcion="Consulta y paga tus pólizas"
 *   icono="pi pi-file"
 *   ruta="/cartera"
 * />
 *
 * Validates: Requirements 6.2, 6.3
 */
@Component({
  selector: 'app-card-acceso',
  standalone: true,
  imports: [BotonSecundario],
  templateUrl: './card-acceso.html',
  styleUrl: './card-acceso.scss',
})
export class CardAcceso {
  private readonly router = inject(Router);

  /** Título principal de la tarjeta. */
  readonly titulo = input.required<string>();

  /** Texto descriptivo de la funcionalidad. */
  readonly descripcion = input.required<string>();

  /** Clase de ícono PrimeIcons (e.g. "pi pi-file"). */
  readonly icono = input.required<string>();

  /** Ruta de navegación al hacer clic en el botón CTA. */
  readonly ruta = input.required<string>();

  /** Navega a la ruta configurada usando el Router de Angular. */
  protected onNavegar(): void {
    this.router.navigate([this.ruta()]);
  }
}
