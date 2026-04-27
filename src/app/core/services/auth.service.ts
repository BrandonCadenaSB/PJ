import { Injectable, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, of, delay, tap } from 'rxjs';

import { User } from '../models/user.model';

/** Clave de localStorage para persistir la sesión mock. */
const STORAGE_KEY = 'sb_portal_user';

/** Clave de localStorage para el token de acceso mock. */
const TOKEN_KEY = 'sb_portal_token';

/**
 * Token de acceso hardcodeado para pruebas con servicios del backend.
 * TEMPORAL: Reemplazar por el token real obtenido del flujo OAuth.
 * Pegar aquí el token JWT válido para probar los endpoints.
 */
const MOCK_ACCESS_TOKEN = '';

/**
 * Servicio de autenticación mock para fase inicial.
 * Simula login exitoso sin integración real con backend.
 * Persiste el usuario en localStorage para que la sesión
 * sobreviva recargas de página durante el desarrollo.
 *
 * NOTA: En producción se reemplazará por integración OAuth real
 * con cookies httpOnly. localStorage se usa solo en esta fase mock.
 *
 * Expone signals de solo lectura para el estado de autenticación
 * y los datos del usuario, siguiendo el patrón reactivo de Angular 21.
 *
 * Valida: Requerimientos 4.8, 4.9
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly platformId = inject(PLATFORM_ID);

  /** Signal interno mutable para el estado de autenticación. */
  private readonly isAuthenticatedSignal = signal(false);

  /** Signal interno mutable para los datos del usuario. */
  private readonly userSignal = signal<User | null>(null);

  /** Signal de solo lectura que indica si el usuario está autenticado. */
  readonly isAuthenticated = this.isAuthenticatedSignal.asReadonly();

  /** Signal de solo lectura con los datos del usuario autenticado. */
  readonly user = this.userSignal.asReadonly();

  constructor() {
    this.restoreSession();
  }

  /**
   * Simula un login exitoso con un retardo artificial.
   * Genera un usuario mock a partir del email proporcionado,
   * lo persiste en localStorage y actualiza los signals de estado.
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
        this.setSession(mockUser);
        this.saveTokenToStorage(MOCK_ACCESS_TOKEN);
      }),
    );
  }

  /**
   * Cierra la sesión del usuario limpiando el estado de autenticación
   * y removiendo los datos de localStorage.
   */
  logout(): void {
    this.isAuthenticatedSignal.set(false);
    this.userSignal.set(null);
    this.removeFromStorage();
    this.removeTokenFromStorage();
  }

  /**
   * Establece la sesión del usuario: actualiza signals y persiste en localStorage.
   * @param user Datos del usuario autenticado.
   */
  private setSession(user: User): void {
    this.userSignal.set(user);
    this.isAuthenticatedSignal.set(true);
    this.saveToStorage(user);
  }

  /**
   * Restaura la sesión desde localStorage al iniciar el servicio.
   * Solo se ejecuta en el navegador (no en SSR).
   */
  private restoreSession(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const token = localStorage.getItem(TOKEN_KEY);
      if (stored && token) {
        const user: User = JSON.parse(stored);
        this.userSignal.set(user);
        this.isAuthenticatedSignal.set(true);
      } else {
        // Si falta alguno de los dos, limpiar todo
        this.removeFromStorage();
        this.removeTokenFromStorage();
      }
    } catch {
      this.removeFromStorage();
      this.removeTokenFromStorage();
    }
  }

  /**
   * Persiste los datos del usuario en localStorage.
   * @param user Datos del usuario a guardar.
   */
  private saveToStorage(user: User): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch {
      // localStorage lleno o no disponible — silenciar
    }
  }

  /**
   * Remueve los datos del usuario de localStorage.
   */
  private removeFromStorage(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // localStorage no disponible — silenciar
    }
  }

  /**
   * Persiste el token de acceso en localStorage.
   * @param token Token de acceso a guardar.
   */
  private saveTokenToStorage(token: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // localStorage lleno o no disponible — silenciar
    }
  }

  /**
   * Remueve el token de acceso de localStorage.
   */
  private removeTokenFromStorage(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // localStorage no disponible — silenciar
    }
  }

  /**
   * Obtiene el token de acceso desde localStorage.
   * Usado por el auth interceptor para adjuntar el header Authorization.
   * @returns Token de acceso o null si no existe.
   */
  getToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  }
}
