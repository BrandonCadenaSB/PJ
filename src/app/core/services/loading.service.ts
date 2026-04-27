import { Injectable, signal } from '@angular/core';

/**
 * Servicio global de indicador de carga.
 * Mantiene un contador de peticiones activas para soportar
 * múltiples peticiones concurrentes sin desactivar el loading
 * prematuramente.
 *
 * Expone un signal de solo lectura `isLoading` que indica
 * si hay al menos una petición HTTP en curso.
 *
 * Valida: Requerimientos 2.5, 2.6
 */
@Injectable({ providedIn: 'root' })
export class LoadingService {
  /** Contador interno de peticiones activas. */
  private activeRequests = 0;

  /** Signal interno mutable para el estado de carga. */
  private readonly loadingSignal = signal(false);

  /** Signal de solo lectura que indica si hay peticiones en curso. */
  readonly isLoading = this.loadingSignal.asReadonly();

  /** Incrementa el contador de peticiones activas y activa el loading. */
  show(): void {
    this.activeRequests++;
    this.loadingSignal.set(true);
  }

  /** Decrementa el contador y desactiva el loading cuando llega a cero. */
  hide(): void {
    this.activeRequests = Math.max(0, this.activeRequests - 1);
    if (this.activeRequests === 0) {
      this.loadingSignal.set(false);
    }
  }
}
