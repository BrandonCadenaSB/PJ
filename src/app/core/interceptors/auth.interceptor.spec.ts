import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';

import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should set withCredentials to true on GET requests', () => {
    // Given
    const url = '/api/test';

    // When
    http.get(url).subscribe();

    // Then
    const req = httpTesting.expectOne(url);
    expect(req.request.withCredentials).toBe(true);
    req.flush({});
  });

  it('should set withCredentials to true on POST requests', () => {
    // Given
    const url = '/api/test';

    // When
    http.post(url, { data: 'test' }).subscribe();

    // Then
    const req = httpTesting.expectOne(url);
    expect(req.request.withCredentials).toBe(true);
    req.flush({});
  });

  it('should set withCredentials to true on PUT requests', () => {
    // Given
    const url = '/api/test';

    // When
    http.put(url, { data: 'updated' }).subscribe();

    // Then
    const req = httpTesting.expectOne(url);
    expect(req.request.withCredentials).toBe(true);
    req.flush({});
  });

  it('should set withCredentials to true on DELETE requests', () => {
    // Given
    const url = '/api/test';

    // When
    http.delete(url).subscribe();

    // Then
    const req = httpTesting.expectOne(url);
    expect(req.request.withCredentials).toBe(true);
    req.flush({});
  });

  it('should pass through the response body unchanged', () => {
    // Given
    const url = '/api/data';
    const expectedBody = { id: '1', name: 'Test' };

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
