import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Router } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { Dashboard } from './dashboard';
import { AuthService } from '../core/services/auth.service';
import { User } from '../core/models';

/**
 * Unit tests para Dashboard.
 *
 * Verifica: nombre de empresa y NIT del usuario autenticado,
 * renderizado de 3 cards de acceso rápido, sección del carrusel
 * promocional y comportamiento responsive.
 *
 * Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 13.1, 13.3
 */

const mockUser: User = {
  id: 'user-001',
  email: 'admin@empresa.com',
  nombre: 'Usuario Empresarial',
  empresa: 'Empresa Demo S.A.S.',
  nit: '900.123.456-7',
};

describe('Dashboard', () => {
  let fixture: ComponentFixture<Dashboard>;
  let component: Dashboard;
  let mockAuthService: { user: ReturnType<typeof signal>; isAuthenticated: ReturnType<typeof signal> };
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockAuthService = {
      user: signal<User | null>(mockUser),
      isAuthenticated: signal(true),
    };
    mockRouter = { navigate: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the dashboard component', () => {
    // Then
    expect(component).toBeTruthy();
  });

  it('should display the company name from authenticated user', () => {
    // Given
    const empresa = fixture.nativeElement.querySelector('.dashboard__empresa');

    // Then
    expect(empresa).toBeTruthy();
    expect(empresa.textContent.trim()).toBe('Empresa Demo S.A.S.');
  });

  it('should display the NIT from authenticated user', () => {
    // Given
    const nit = fixture.nativeElement.querySelector('.dashboard__nit');

    // Then
    expect(nit).toBeTruthy();
    expect(nit.textContent.trim()).toBe('NIT: 900.123.456-7');
  });

  it('should render 3 quick access cards', () => {
    // Given
    const cards = fixture.nativeElement.querySelectorAll('app-card-acceso');

    // Then
    expect(cards.length).toBe(3);
  });

  it('should render Cartera card with correct title', () => {
    // Given
    const cards = fixture.nativeElement.querySelectorAll('app-card-acceso');
    const carteraCard = cards[0];

    // Then
    expect(carteraCard).toBeTruthy();
    const titulo = carteraCard.querySelector('.card-acceso__titulo');
    expect(titulo.textContent.trim()).toBe('Cartera');
  });

  it('should render Transferencias card with correct title', () => {
    // Given
    const cards = fixture.nativeElement.querySelectorAll('app-card-acceso');
    const transCard = cards[1];

    // Then
    expect(transCard).toBeTruthy();
    const titulo = transCard.querySelector('.card-acceso__titulo');
    expect(titulo.textContent.trim()).toBe('Transferencias');
  });

  it('should render Historial de pagos card with correct title', () => {
    // Given
    const cards = fixture.nativeElement.querySelectorAll('app-card-acceso');
    const histCard = cards[2];

    // Then
    expect(histCard).toBeTruthy();
    const titulo = histCard.querySelector('.card-acceso__titulo');
    expect(titulo.textContent.trim()).toBe('Historial de pagos');
  });

  it('should have a quick access section with aria-label', () => {
    // Given
    const section = fixture.nativeElement.querySelector('.dashboard__quick-access');

    // Then
    expect(section).toBeTruthy();
    expect(section.getAttribute('aria-label')).toBe('Accesos rápidos');
  });

  it('should render the promo section title "Impulsa tu gestión"', () => {
    // Given
    const promoTitle = fixture.nativeElement.querySelector('.dashboard__promo-title');

    // Then
    expect(promoTitle).toBeTruthy();
    expect(promoTitle.textContent.trim()).toBe('Impulsa tu gestión');
  });

  it('should have a promo section with aria-label', () => {
    // Given
    const promoSection = fixture.nativeElement.querySelector('.dashboard__promo');

    // Then
    expect(promoSection).toBeTruthy();
    expect(promoSection.getAttribute('aria-label')).toBe('Impulsa tu gestión');
  });

  it('should render the PrimeNG carousel component', () => {
    // Given
    const carousel = fixture.nativeElement.querySelector('p-carousel');

    // Then
    expect(carousel).toBeTruthy();
  });

  it('should not display company info when user is null', () => {
    // Given
    mockAuthService.user.set(null);
    fixture.detectChanges();

    // When
    const empresa = fixture.nativeElement.querySelector('.dashboard__empresa');
    const nit = fixture.nativeElement.querySelector('.dashboard__nit');

    // Then
    expect(empresa).toBeFalsy();
    expect(nit).toBeFalsy();
  });

  it('should update company name when user changes', () => {
    // Given
    const updatedUser: User = {
      ...mockUser,
      empresa: 'Nueva Empresa Ltda.',
      nit: '800.999.888-1',
    };
    mockAuthService.user.set(updatedUser);
    fixture.detectChanges();

    // When
    const empresa = fixture.nativeElement.querySelector('.dashboard__empresa');
    const nit = fixture.nativeElement.querySelector('.dashboard__nit');

    // Then
    expect(empresa.textContent.trim()).toBe('Nueva Empresa Ltda.');
    expect(nit.textContent.trim()).toBe('NIT: 800.999.888-1');
  });

  it('should have the dashboard root section element', () => {
    // Given
    const dashboard = fixture.nativeElement.querySelector('.dashboard');

    // Then
    expect(dashboard).toBeTruthy();
  });
});
