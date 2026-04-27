import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpParams } from '@angular/common/http';

import { ApiService } from './api.service';
import { ENVIRONMENT, Environment } from '../../environments/environment';

const mockEnvironment: Environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/api/v1',
  tenantId: 'test-tenant-001',
  recaptchaSiteKey: '6Le-test',
  features: {
    transferencias: false,
    adminUsuarios: false,
  },
};

interface TestResponse {
  id: string;
  name: string;
}

describe('ApiService', () => {
  let service: ApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ENVIRONMENT, useValue: mockEnvironment },
      ],
    });

    service = TestBed.inject(ApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  describe('get', () => {
    it('should perform a GET request with the full URL built from environment baseUrl', () => {
      // Given
      const expectedData: TestResponse = { id: '1', name: 'Test' };

      // When
      service.get<TestResponse>('/polizas').subscribe((data) => {
        // Then
        expect(data).toEqual(expectedData);
      });

      const req = httpTesting.expectOne('http://localhost:3000/api/v1/polizas');
      expect(req.request.method).toBe('GET');
      req.flush(expectedData);
    });

    it('should pass HttpParams when provided', () => {
      // Given
      const params = new HttpParams().set('ramo', 'vida').set('estado', 'vigente');

      // When
      service.get<TestResponse[]>('/polizas', params).subscribe();

      // Then
      const req = httpTesting.expectOne(
        (r) => r.url === 'http://localhost:3000/api/v1/polizas'
      );
      expect(req.request.params.get('ramo')).toBe('vida');
      expect(req.request.params.get('estado')).toBe('vigente');
      req.flush([]);
    });
  });

  describe('post', () => {
    it('should perform a POST request with body', () => {
      // Given
      const body = { nombre: 'Nueva Póliza', valor: 1250000 };
      const expectedResponse: TestResponse = { id: '2', name: 'Nueva Póliza' };

      // When
      service.post<TestResponse>('/polizas', body).subscribe((data) => {
        // Then
        expect(data).toEqual(expectedResponse);
      });

      const req = httpTesting.expectOne('http://localhost:3000/api/v1/polizas');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(body);
      req.flush(expectedResponse);
    });
  });

  describe('put', () => {
    it('should perform a PUT request with body', () => {
      // Given
      const body = { nombre: 'Póliza Actualizada' };
      const expectedResponse: TestResponse = { id: '1', name: 'Póliza Actualizada' };

      // When
      service.put<TestResponse>('/polizas/1', body).subscribe((data) => {
        // Then
        expect(data).toEqual(expectedResponse);
      });

      const req = httpTesting.expectOne('http://localhost:3000/api/v1/polizas/1');
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(body);
      req.flush(expectedResponse);
    });
  });

  describe('delete', () => {
    it('should perform a DELETE request', () => {
      // Given
      const expectedResponse: TestResponse = { id: '1', name: 'Eliminada' };

      // When
      service.delete<TestResponse>('/polizas/1').subscribe((data) => {
        // Then
        expect(data).toEqual(expectedResponse);
      });

      const req = httpTesting.expectOne('http://localhost:3000/api/v1/polizas/1');
      expect(req.request.method).toBe('DELETE');
      req.flush(expectedResponse);
    });
  });

  describe('URL construction', () => {
    it('should build URLs using the environment apiBaseUrl', () => {
      // When
      service.get<TestResponse>('/cartera/polizas').subscribe();

      // Then
      const req = httpTesting.expectOne('http://localhost:3000/api/v1/cartera/polizas');
      expect(req.request.url).toBe('http://localhost:3000/api/v1/cartera/polizas');
      req.flush({});
    });
  });
});
