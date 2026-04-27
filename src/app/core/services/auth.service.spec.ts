import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('initial state', () => {
    it('should not be authenticated initially', () => {
      // Then
      expect(service.isAuthenticated()).toBe(false);
    });

    it('should have null user initially', () => {
      // Then
      expect(service.user()).toBeNull();
    });
  });

  describe('login', () => {
    it('should set isAuthenticated to true after login completes', () => {
      // Given
      const email = 'usuario@empresa.com';

      // When
      service.login(email).subscribe();
      vi.advanceTimersByTime(800);

      // Then
      expect(service.isAuthenticated()).toBe(true);
    });

    it('should set user with correct email after login completes', () => {
      // Given
      const email = 'test@segurosbolivar.com';

      // When
      service.login(email).subscribe();
      vi.advanceTimersByTime(800);

      // Then
      const user = service.user();
      expect(user).not.toBeNull();
      expect(user!.email).toBe(email);
    });

    it('should populate all user fields after login', () => {
      // Given
      const email = 'admin@empresa.co';

      // When
      service.login(email).subscribe();
      vi.advanceTimersByTime(800);

      // Then
      const user = service.user();
      expect(user).not.toBeNull();
      expect(user!.id).toBeTruthy();
      expect(user!.nombre).toBeTruthy();
      expect(user!.empresa).toBeTruthy();
      expect(user!.nit).toBeTruthy();
    });

    it('should emit true from the login observable', () => {
      // Given
      let result: boolean | undefined;

      // When
      service.login('user@test.com').subscribe((value) => {
        result = value;
      });
      vi.advanceTimersByTime(800);

      // Then
      expect(result).toBe(true);
    });

    it('should not update state before the simulated delay completes', () => {
      // Given
      const email = 'user@test.com';

      // When
      service.login(email).subscribe();
      vi.advanceTimersByTime(400);

      // Then — still not authenticated mid-delay
      expect(service.isAuthenticated()).toBe(false);
      expect(service.user()).toBeNull();

      // Cleanup — complete the delay
      vi.advanceTimersByTime(400);
    });
  });

  describe('logout', () => {
    it('should set isAuthenticated to false after logout', () => {
      // Given — login first
      service.login('user@test.com').subscribe();
      vi.advanceTimersByTime(800);
      expect(service.isAuthenticated()).toBe(true);

      // When
      service.logout();

      // Then
      expect(service.isAuthenticated()).toBe(false);
    });

    it('should set user to null after logout', () => {
      // Given — login first
      service.login('user@test.com').subscribe();
      vi.advanceTimersByTime(800);
      expect(service.user()).not.toBeNull();

      // When
      service.logout();

      // Then
      expect(service.user()).toBeNull();
    });
  });
});
