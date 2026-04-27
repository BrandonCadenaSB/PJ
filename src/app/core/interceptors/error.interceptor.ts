import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, retry, throwError, timer } from 'rxjs';

/**
 * Interceptor de manejo centralizado de errores HTTP.
 *
 * Clasifica los errores por código de estado y aplica la estrategia
 * correspondiente:
 *
 * - **Error de red** (status 0): reintenta una vez; si falla, emite
 *   error con mensaje "Error de conexión".
 * - **401**: redirige a /login con mensaje "Sesión expirada".
 * - **403**: emite error con mensaje "No tiene permisos para realizar esta acción".
 * - **404**: emite error con mensaje "Recurso no encontrado".
 * - **422**: emite error con los detalles de validación del servidor.
 * - **429**: reintenta con backoff exponencial (1s, 2s, 4s) hasta 3 intentos;
 *   si agota los reintentos, emite error con mensaje "Servicio ocupado".
 * - **500**: emite error con mensaje genérico "Error interno, intente más tarde".
 * - **Otros**: emite error con mensaje genérico.
 *
 * Los detalles técnicos del error se registran internamente via console.error
 * sin exponer información sensible al usuario.
 *
 * Valida: Requerimientos 2.4, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    retry({
      count: 3,
      delay: (error: HttpErrorResponse, retryCount: number) => {
        // Solo reintentar errores de red (status 0) y HTTP 429
        if (isNetworkError(error)) {
          // Error de red: reintentar una sola vez
          if (retryCount > 1) {
            return throwError(() => error);
          }
          return timer(500);
        }

        if (error.status === 429) {
          // Backoff exponencial: 1s, 2s, 4s
          const delayMs = Math.pow(2, retryCount - 1) * 1000;
          return timer(delayMs);
        }

        // No reintentar otros errores
        return throwError(() => error);
      },
    }),
    catchError((error: HttpErrorResponse) => {
      const errorDetail = buildErrorDetail(error, req.url);
      logError(errorDetail);

      if (isNetworkError(error)) {
        return throwError(() => ({
          ...error,
          userMessage: 'Error de conexión. Verifique su conexión a internet e intente nuevamente.',
          retryable: true,
        }));
      }

      switch (error.status) {
        case 401:
          router.navigate(['/login'], {
            queryParams: { reason: 'session-expired' },
          });
          return throwError(() => ({
            ...error,
            userMessage: 'Sesión expirada. Por favor inicie sesión nuevamente.',
          }));

        case 403:
          return throwError(() => ({
            ...error,
            userMessage: 'No tiene permisos para realizar esta acción.',
            showModal: true,
          }));

        case 404:
          return throwError(() => ({
            ...error,
            userMessage: 'Recurso no encontrado.',
          }));

        case 422:
          return throwError(() => ({
            ...error,
            userMessage: 'Error de validación.',
            validationErrors: error.error?.errors ?? error.error,
            showInline: true,
          }));

        case 429:
          return throwError(() => ({
            ...error,
            userMessage: 'Servicio ocupado, intente más tarde.',
            retryable: true,
          }));

        case 500:
          return throwError(() => ({
            ...error,
            userMessage: 'Error interno, intente más tarde.',
          }));

        default:
          return throwError(() => ({
            ...error,
            userMessage: 'Ha ocurrido un error inesperado. Intente más tarde.',
          }));
      }
    }),
  );
};

/**
 * Determina si el error es un error de red (sin respuesta del servidor).
 * @param error Respuesta de error HTTP
 * @returns true si es un error de red
 */
function isNetworkError(error: HttpErrorResponse): boolean {
  return error.status === 0;
}

/**
 * Construye un objeto de detalle de error para logging interno.
 * No expone información sensible al usuario.
 * @param error Respuesta de error HTTP
 * @param path URL de la petición que falló
 * @returns Objeto con detalles del error
 */
function buildErrorDetail(
  error: HttpErrorResponse,
  path: string,
): {
  statusCode: number;
  message: string;
  correlationId: string | undefined;
  timestamp: string;
  path: string;
} {
  return {
    statusCode: error.status,
    message: error.message,
    correlationId: error.headers?.get('X-Correlation-Id') ?? undefined,
    timestamp: new Date().toISOString(),
    path,
  };
}

/**
 * Registra los detalles del error internamente.
 * Utiliza console.error para logging estructurado.
 * @param detail Detalles del error
 */
function logError(detail: {
  statusCode: number;
  message: string;
  correlationId: string | undefined;
  timestamp: string;
  path: string;
}): void {
  console.error('[HTTP Error]', {
    statusCode: detail.statusCode,
    path: detail.path,
    correlationId: detail.correlationId,
    timestamp: detail.timestamp,
  });
}
