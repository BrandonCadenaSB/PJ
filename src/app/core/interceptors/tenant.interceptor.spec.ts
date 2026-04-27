import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';

import { tenantInterceptor } from './tenant.interceptor';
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

describe('tenantInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([tenantInterceptor])),
        provideHttpClientTesting(),
        { provide: ENVIRONMENT, useValue: mockEnvironment },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should add X-Tenant-Id header to GET requests', () => {
    // Given
    const url = '/api/polizas';

    // When
    http.get(url).subscribe();

    // Then
    const req = httpTesting.expectOne(url);
    expect(req.request.headers.get('X-Tenant-Id')).toBe('test-tenant-001');
    req.flush({});
  });

  it('should add X-Tenant-Id header to POST requests', () => {
    // Given
    const url = '/api/polizas';

    // When
    http.post(url, { data: 'test' }).subscribe();

    // Then
    const req = httpTesting.expectOne(url);
    expect(req.request.headers.get('X-Tenant-Id')).toBe('test-tenant-001');
    req.flush({});
  });

  it('should use the tenantId from the environment configuration', () => {
    // Given
    const url = '/api/cartera';

    // When
    http.get(url).subscribe();

    // Then
    const req = httpTesting.expectOne(url);
    expect(req.request.headers.get('X-Tenant-Id')).toBe(mockEnvironment.tenantId);
    req.flush({});
  });

  it('should pass through the response body unchanged', () => {
    // Given
    const url = '/api/data';
    const expectedBody = { id: '1', ramo: 'vida' };

    // When
    let result: unknown;
    http.get(url).subscribe((data) => {
      result = data;
    });

    // Then
    const req = httpTesting.expectOne(url);
    req.flush(expectedBody);
    expect(result).toEqual(expectedBody);
  });
});
