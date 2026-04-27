import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';

import { AuthService } from '../services/auth.service';

/**
 * Interceptor que adjunta credenciales de autenticación a cada petición HTTP.
 *
 * - Agrega `withCredentials: true` para cookies httpOnly.
 * - Si hay un token en localStorage (vía AuthService.getToken()),
 *   agrega el header `Authorization: Bearer <token>`.
 *
 * Valida: Requerimiento 2.2
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  const clonedRequest = req.clone({
    withCredentials: true,
    ...(token ? { setHeaders: { Authorization: `Bearer ${token}` } } : {}),
  });

  return next(clonedRequest);
};
