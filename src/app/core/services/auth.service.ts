import { Injectable, signal } from '@angular/core';
import { Observable, of, delay, tap } from 'rxjs';

import { User } from '../models/user.model';

/**
 * Servicio de autenticación mock para fase inicial.
 * Simula login exitoso sin integración real con backend.
 * Se reemplazará por integración OAuth real en fases posteriores.
 *
 * Expone signals de solo lectura para el estado de autenticación
 * y los datos del usuario, siguiendo el patrón reactivo de Angular 21.
 *
 * Valida: Requerimientos 4.8, 4.9
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  /** Signal interno mutable para el estado de autenticación. */
  private readonly isAuthenticatedSignal = signal(false);

  /** Signal interno mutable para los datos del usuario. */
  private readonly userSignal = signal<User | null>(null);

  /** Signal de solo lectura que indica si el usuario está autenticado. */
  readonly isAuthenticated = this.isAuthenticatedSignal.asReadonly();

  /** Signal de solo lectura con los datos del usuario autenticado. */
  readonly user = this.userSignal.asReadonly();

  /**
   * Simula un login exitoso con un retardo artificial.
   * Genera un usuario mock a partir del email proporcionado
   * y actualiza los signals de estado.
   *
   * @param email Correo electrónico del usuario
   * @returns Observable<boolean> que emite true tras autenticación simulada
   */
  login(email: string): Observable<boolean> {
    const mockUser: User = {
      id: crypto.randomUUID(),
      email,
      nombre: 'Usuario Empresarial',
      empresa: 'Empresa Demo S.A.S.',
      nit: '900.123.456-7',
    };

    return of(true).pipe(
      delay(800),
      tap(() => {
        this.userSignal.set(mockUser);
        this.isAuthenticatedSignal.set(true);
      }),
    );
  }

  /**
   * Cierra la sesión del usuario limpiando el estado de autenticación.
   * Restablece los signals a sus valores iniciales.
   */
  logout(): void {
    this.isAuthenticatedSignal.set(false);
    this.userSignal.set(null);
  }
}
