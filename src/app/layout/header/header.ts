import { Component, inject } from '@angular/core';
import { Avatar } from 'primeng/avatar';

import { AuthService } from '../../core/services/auth.service';

/**
 * Componente Header del layout general.
 * Muestra el logo de Seguros Bolívar a la izquierda y el avatar
 * con nombre del usuario y enlace "Perfil" a la derecha.
 *
 * Altura fija de 64px, fondo blanco con box-shadow sutil.
 * Usa PrimeNG Avatar para la imagen del usuario.
 *
 * Valida: Requerimiento 5.2
 */
@Component({
  selector: 'app-header',
  imports: [Avatar],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  /** Servicio de autenticación para obtener datos del usuario. */
  private readonly authService = inject(AuthService);

  /** Signal de solo lectura con los datos del usuario autenticado. */
  protected readonly user = this.authService.user;
}
