import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs';

import { LoadingService } from '../services/loading.service';

/**
 * Interceptor que activa/desactiva el indicador de carga global.
 * Utiliza LoadingService con contador de peticiones activas para
 * soportar múltiples peticiones concurrentes correctamente.
 *
 * Activa el loading al iniciar la petición y lo desactiva al
 * finalizar (éxito o error) mediante el operador finalize.
 *
 * Valida: Requerimientos 2.5, 2.6
 */
export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loadingService = inject(LoadingService);

  loadingService.show();

  return next(req).pipe(
    finalize(() => {
      loadingService.hide();
    }),
  );
};
