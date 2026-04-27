import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { Router } from '@angular/router';
import { vi } from 'vitest';

import { errorInterceptor } from './error.interceptor';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        {
          provide: Router,
          useValue: {
            navigate: vi.fn(),
          },
        },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);

    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    httpTesting.verify();
    vi.restoreAllMocks();
  });

  describe('HTTP 401 — Sesión expirada', () => {
    it('should redirect to /login with session-expired reason', () => {
      // Given
      let errorResult: any;
      http.get('/api/test').subscribe({
        error: (err) => {
          errorResult = err;
        },
      });

      // When
      httpTesting
        .expectOne('/api/test')
        .flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

      // Then
      expect(router.navigate).toHaveBeenCalledWith(['/login'], {
        queryParams: { reason: 'session-expired' },
      });
      expect(errorResult.userMessage).toContain('Sesión expirada');
    });
  });

  describe('HTTP 403 — Sin permisos', () => {
    it('should emit error with permission message and showModal flag', () => {
      // Given
      let errorResult: any;
      http.get('/api/admin').subscribe({
        error: (err) => {
          errorResult = err;
        },
      });

      // When
      httpTesting
        .expectOne('/api/admin')
        .flush('Forbidden', { status: 403, statusText: 'Forbidden' });

      // Then
      expect(errorResult.userMessage).toBe('No tiene permisos para realizar esta acción.');
      expect(errorResult.showModal).toBe(true);
    });
  });

  describe('HTTP 404 — Recurso no encontrado', () => {
    it('should emit error with not found message', () => {
      // Given
      let errorResult: any;
      http.get('/api/polizas/999').subscribe({
        error: (err) => {
          errorResult = err;
        },
      });

      // When
      httpTesting
        .expectOne('/api/polizas/999')
        .flush('Not Found', { status: 404, statusText: 'Not Found' });

      // Then
      expect(errorResult.userMessage).toBe('Recurso no encontrado.');
    });
  });

  describe('HTTP 422 — Error de validación', () => {
    it('should emit error with validation errors from server', () => {
      // Given
      const validationErrors = {
        errors: { email: 'Formato inválido', nombre: 'Campo requerido' },
      };
      let errorResult: any;
      http.post('/api/usuarios', {}).subscribe({
        error: (err) => {
          errorResult = err;
        },
      });

      // When
      httpTesting
        .expectOne('/api/usuarios')
        .flush(validationErrors, { status: 422, statusText: 'Unprocessable Entity' });

      // Then
      expect(errorResult.userMessage).toBe('Error de validación.');
      expect(errorResult.validationErrors).toEqual(validationErrors.errors);
      expect(errorResult.showInline).toBe(true);
    });
  });

  describe('HTTP 429 — Servicio ocupado', () => {
    it('should emit error with busy message after retries are exhausted', () => {
      // Given
      vi.useFakeTimers();
      let errorResult: any;
      http.get('/api/cartera').subscribe({
        error: (err) => {
          errorResult = err;
        },
      });

      // When — flush 429 for initial + 3 retries (4 total)
      httpTesting
        .expectOne('/api/cartera')
        .flush('Too Many Requests', { status: 429, statusText: 'Too Many Requests' });

      // Retry 1 — after 1s backoff
      vi.advanceTimersByTime(1000);
      httpTesting
        .expectOne('/api/cartera')
        .flush('Too Many Requests', { status: 429, statusText: 'Too Many Requests' });

      // Retry 2 — after 2s backoff
      vi.advanceTimersByTime(2000);
      httpTesting
        .expectOne('/api/cartera')
        .flush('Too Many Requests', { status: 429, statusText: 'Too Many Requests' });

      // Retry 3 — after 4s backoff
      vi.advanceTimersByTime(4000);
      httpTesting
        .expectOne('/api/cartera')
        .flush('Too Many Requests', { status: 429, statusText: 'Too Many Requests' });

      // Then
      expect(errorResult.userMessage).toBe('Servicio ocupado, intente más tarde.');
      expect(errorResult.retryable).toBe(true);

      vi.useRealTimers();
    });
  });

  describe('HTTP 500 — Error interno', () => {
    it('should emit error with generic internal error message', () => {
      // Given
      let errorResult: any;
      http.get('/api/pagos').subscribe({
        error: (err) => {
          errorResult = err;
        },
      });

      // When
      httpTesting
        .expectOne('/api/pagos')
        .flush('Internal Server Error', { status: 500, statusText: 'Internal Server Error' });

      // Then
      expect(errorResult.userMessage).toBe('Error interno, intente más tarde.');
    });
  });

  describe('Error de red (status 0)', () => {
    it('should emit connection error message after retry fails', () => {
      // Given
      vi.useFakeTimers();
      let errorResult: any;
      http.get('/api/test').subscribe({
        error: (err) => {
          errorResult = err;
        },
      });

      // When — first attempt: network error
      httpTesting.expectOne('/api/test').error(new ProgressEvent('error'));

      // Retry 1 — after 500ms
      vi.advanceTimersByTime(500);
      httpTesting.expectOne('/api/test').error(new ProgressEvent('error'));

      // Then — after retry exhausted, should emit connection error
      expect(errorResult.userMessage).toContain('Error de conexión');
      expect(errorResult.retryable).toBe(true);

      vi.useRealTimers();
    });
  });

  describe('Logging interno', () => {
    it('should log error details via console.error without exposing to user', () => {
      // Given
      http.get('/api/test').subscribe({
        error: () => {
          /* expected */
        },
      });

      // When
      httpTesting
        .expectOne('/api/test')
        .flush('Not Found', { status: 404, statusText: 'Not Found' });

      // Then
      expect(console.error).toHaveBeenCalledWith(
        '[HTTP Error]',
        expect.objectContaining({
          statusCode: 404,
          path: '/api/test',
          timestamp: expect.any(String),
        }),
      );
    });
  });

  describe('Successful requests', () => {
    it('should pass through successful responses without modification', () => {
      // Given
      const expectedData = { id: '1', nombre: 'Póliza Test' };

      // When
      let result: unknown;
      http.get('/api/polizas/1').subscribe((data) => {
        result = data;
      });

      httpTesting.expectOne('/api/polizas/1').flush(expectedData);

      // Then
      expect(result).toEqual(expectedData);
    });
  });
});
