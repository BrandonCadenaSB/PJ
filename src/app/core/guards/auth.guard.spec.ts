import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { vi } from 'vitest';

import { AuthService } from '../services/auth.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  let authService: AuthService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: Router,
          useValue: {
            createUrlTree: vi.fn((commands: string[]) => {
              return { toString: () => commands.join('/') } as UrlTree;
            }),
          },
        },
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: vi.fn(),
          },
        },
      ],
    });

    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  it('should return true when user is authenticated', () => {
    // Given
    vi.mocked(authService.isAuthenticated).mockReturnValue(true);

    // When
    const result = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));

    // Then
    expect(result).toBe(true);
  });

  it('should return UrlTree to /login when user is not authenticated', () => {
    // Given
    vi.mocked(authService.isAuthenticated).mockReturnValue(false);

    // When
    const result = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));

    // Then
    expect(result).not.toBe(true);
    expect(router.createUrlTree).toHaveBeenCalledWith(['/login']);
  });

  it('should redirect unauthenticated users to login page', () => {
    // Given
    vi.mocked(authService.isAuthenticated).mockReturnValue(false);
    const loginUrlTree = { toString: () => '/login' } as UrlTree;
    vi.mocked(router.createUrlTree).mockReturnValue(loginUrlTree);

    // When
    const result = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));

    // Then
    expect(result).toBe(loginUrlTree);
  });
});
