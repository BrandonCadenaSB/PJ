import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';

import { loadingInterceptor } from './loading.interceptor';
import { LoadingService } from '../services/loading.service';

describe('loadingInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;
  let loadingService: LoadingService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([loadingInterceptor])),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
    loadingService = TestBed.inject(LoadingService);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should activate loading signal when a request starts', () => {
    // Given
    expect(loadingService.isLoading()).toBe(false);

    // When
    http.get('/api/test').subscribe();

    // Then
    expect(loadingService.isLoading()).toBe(true);

    // Cleanup
    httpTesting.expectOne('/api/test').flush({});
  });

  it('should deactivate loading signal when a request completes successfully', () => {
    // Given
    http.get('/api/test').subscribe();
    expect(loadingService.isLoading()).toBe(true);

    // When
    httpTesting.expectOne('/api/test').flush({});

    // Then
    expect(loadingService.isLoading()).toBe(false);
  });

  it('should deactivate loading signal when a request fails', () => {
    // Given
    http.get('/api/test').subscribe({
      error: () => {
        /* expected error */
      },
    });
    expect(loadingService.isLoading()).toBe(true);

    // When
    httpTesting
      .expectOne('/api/test')
      .flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

    // Then
    expect(loadingService.isLoading()).toBe(false);
  });

  it('should keep loading active while concurrent requests are in progress', () => {
    // Given
    http.get('/api/first').subscribe();
    http.get('/api/second').subscribe();
    expect(loadingService.isLoading()).toBe(true);

    // When — complete first request
    httpTesting.expectOne('/api/first').flush({});

    // Then — still loading because second request is pending
    expect(loadingService.isLoading()).toBe(true);

    // Cleanup — complete second request
    httpTesting.expectOne('/api/second').flush({});
    expect(loadingService.isLoading()).toBe(false);
  });

  it('should deactivate loading only when all concurrent requests complete', () => {
    // Given
    http.get('/api/a').subscribe();
    http.get('/api/b').subscribe();
    http.get('/api/c').subscribe();

    // When — complete all requests
    httpTesting.expectOne('/api/a').flush({});
    httpTesting.expectOne('/api/b').flush({});
    httpTesting.expectOne('/api/c').flush({});

    // Then
    expect(loadingService.isLoading()).toBe(false);
  });
});
