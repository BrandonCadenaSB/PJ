import { HttpInterceptorFn } from '@angular/common/http';

/**
 * Interceptor que adjunta withCredentials: true a cada petición HTTP.
 * Esto permite que el navegador envíe cookies httpOnly al servidor,
 * necesario para la autenticación basada en cookies.
 *
 * Valida: Requerimiento 2.2
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const clonedRequest = req.clone({
    withCredentials: true,
  });

  return next(clonedRequest);
};
