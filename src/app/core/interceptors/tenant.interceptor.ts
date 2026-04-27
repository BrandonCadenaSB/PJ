import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';

import { ENVIRONMENT } from '../../environments/environment';

/**
 * Interceptor que agrega el header X-Tenant-Id a cada petición HTTP.
 * El valor del tenant se obtiene de la configuración de entorno
 * inyectada mediante el InjectionToken ENVIRONMENT.
 *
 * Valida: Requerimiento 2.3
 */
export const tenantInterceptor: HttpInterceptorFn = (req, next) => {
  const tenantId = inject(ENVIRONMENT).tenantId;

  const clonedRequest = req.clone({
    setHeaders: {
      'X-Tenant-Id': tenantId,
    },
  });

  return next(clonedRequest);
};
