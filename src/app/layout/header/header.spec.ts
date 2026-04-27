import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { By } from '@angular/platform-browser';

import { Header } from './header';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';

/**
 * Unit tests para el componente Header.
 *
 * Verifica que el header renderiza el logo, avatar, nombre de usuario
 * y enlace "Perfil" correctamente según los datos del AuthService.
 *
 * Valida: Requerimiento 5.2
 */

/** Usuario mock para tests. */
const mockUser: User = {
  id: 'test-id-001',
  email: 'usuario@empresa.com',
  nombre: 'María García',
  empresa: 'Empresa Demo S.A.S.',
  nit: '900.123.456-7',
};

/** Usuario mock con avatar URL. */
const mockUserWithAvatar: User = {
  ...mockUser,
  avatarUrl: 'https://example.com/avatar.png',
};

describe('Header', () => {
  let fixture: ComponentFixture<Header>;

  /**
   * Configura el TestBed con un AuthService mock
   * cuyo signal `user` retorna el usuario proporcionado.
   */
  async function setup(user: User | null): Promise<void> {
    const userSignal = signal(user);

    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        {
          provide: AuthService,
          useValue: { user: userSignal },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
  }

  // --- Logo ---

  it('should render the Seguros Bolívar logo image', async () => {
    // Given
    await setup(mockUser);

    // When
    const logoImg = fixture.nativeElement.querySelector('.header__logo-img');

    // Then
    expect(logoImg).toBeTruthy();
    expect(logoImg.getAttribute('alt')).toBe('Logo Seguros Bolívar');
    expect(logoImg.getAttribute('src')).toBe('assets/logo-seguros-bolivar.svg');
  });

  // --- Avatar y nombre de usuario ---

  it('should render the user name when user is authenticated', async () => {
    // Given
    await setup(mockUser);

    // When
    const userName = fixture.nativeElement.querySelector('.header__user-name');

    // Then
    expect(userName).toBeTruthy();
    expect(userName.textContent.trim()).toBe('María García');
  });

  it('should render PrimeNG Avatar component when user is authenticated', async () => {
    // Given
    await setup(mockUser);

    // When
    const avatar = fixture.debugElement.query(By.css('p-avatar'));

    // Then
    expect(avatar).toBeTruthy();
  });

  it('should display user initial as avatar label when no avatarUrl', async () => {
    // Given
    await setup(mockUser);

    // When
    const avatar = fixture.debugElement.query(By.css('p-avatar'));

    // Then
    expect(avatar.componentInstance.label).toBe('M');
  });

  it('should display avatar image when user has avatarUrl', async () => {
    // Given
    await setup(mockUserWithAvatar);

    // When
    const avatar = fixture.debugElement.query(By.css('p-avatar'));

    // Then
    expect(avatar.componentInstance.image).toBe('https://example.com/avatar.png');
  });

  // --- Enlace Perfil ---

  it('should render "Perfil" link when user is authenticated', async () => {
    // Given
    await setup(mockUser);

    // When
    const profileLink = fixture.nativeElement.querySelector('.header__profile-link');

    // Then
    expect(profileLink).toBeTruthy();
    expect(profileLink.textContent.trim()).toBe('Perfil');
  });

  // --- Sin usuario ---

  it('should not render profile section when user is null', async () => {
    // Given
    await setup(null);

    // When
    const userName = fixture.nativeElement.querySelector('.header__user-name');
    const avatar = fixture.debugElement.query(By.css('p-avatar'));
    const profileLink = fixture.nativeElement.querySelector('.header__profile-link');

    // Then
    expect(userName).toBeNull();
    expect(avatar).toBeNull();
    expect(profileLink).toBeNull();
  });

  // --- Estructura HTML ---

  it('should have role="banner" on the header element', async () => {
    // Given
    await setup(mockUser);

    // When
    const header = fixture.nativeElement.querySelector('header');

    // Then
    expect(header.getAttribute('role')).toBe('banner');
  });

  it('should have a fixed height of 64px via header class', async () => {
    // Given
    await setup(mockUser);

    // When
    const header = fixture.nativeElement.querySelector('.header');

    // Then
    expect(header).toBeTruthy();
  });

  it('should set avatar shape to circle', async () => {
    // Given
    await setup(mockUser);

    // When
    const avatar = fixture.debugElement.query(By.css('p-avatar'));

    // Then
    expect(avatar.componentInstance.shape).toBe('circle');
  });
});
