import { Component } from '@angular/core';

/**
 * Componente Footer del layout general.
 *
 * Muestra enlaces institucionales: "Política de tratamiento de datos",
 * "Términos y condiciones de uso" y "Centro de ayuda", con íconos
 * PrimeIcons y texto en color verde institucional sobre fondo blanco.
 *
 * Validates: Requirement 5.5
 */
@Component({
  selector: 'app-footer',
  standalone: true,
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  /** Enlaces institucionales del footer con ícono y texto. */
  protected readonly links = [
    {
      label: 'Política de tratamiento de datos',
      icon: 'pi pi-shield',
      href: '/politica-datos',
    },
    {
      label: 'Términos y condiciones de uso',
      icon: 'pi pi-file',
      href: '/terminos-condiciones',
    },
    {
      label: 'Centro de ayuda',
      icon: 'pi pi-question-circle',
      href: '/centro-ayuda',
    },
  ];
}
