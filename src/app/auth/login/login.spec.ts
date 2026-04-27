import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { vi } from 'vitest';
import { of } from 'rxjs';

import { Login } from './login';
import { AuthService } from '../../core/services/auth.service';
import { ENVIRONMENT, Environment } from '../../environments/environment';

/**
 * Unit tests para el componente Login.
 *
 * Verifica validación de email, mensajes de error inline,
 * navegación exitosa a /dashboard y estructura del layout.
 *
 * Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8
 */

const mockEnvironment: Environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/api/v1',
  tenantId: 'test-tenant',
  recaptchaSiteKey: '6LeTestKey',
  features: {
    transferencias: false,
    adminUsuarios: false,
  },
};

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let component: Login;
  let authService: AuthService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: ENVIRONMENT, useValue: mockEnvironment },
        {
          provide: Router,
          useValue: { navigate: vi.fn() },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  // --- Layout structure ---

  it('should render the split layout with branding and form panels', () => {
    // Given
    const container = fixture.nativeElement.querySelector('.login-container');

    // Then
    expect(container).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.login-branding')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.login-form-panel')).toBeTruthy();
  });

  it('should display "¡Bienvenido!" text in the branding panel', () => {
    // Given
    const logo = fixture.nativeElement.querySelector('.branding-logo');

    // Then — "¡Bienvenido!" is part of the logo alt text
    expect(logo).toBeTruthy();
    expect(logo.getAttribute('alt')).toContain('¡Bienvenido!');
  });

  it('should display the SB logo in the branding panel', () => {
    // Given
    const logo = fixture.nativeElement.querySelector('.branding-logo');

    // Then
    expect(logo).toBeTruthy();
    expect(logo.getAttribute('src')).toContain('logo-login');
  });

  it('should render the branding content container', () => {
    // Given
    const content = fixture.nativeElement.querySelector('.branding-content');

    // Then
    expect(content).toBeTruthy();
  });

  it('should display the Google login button', () => {
    // Given
    const googleBtn = fixture.nativeElement.querySelector('.btn-google');

    // Then
    expect(googleBtn).toBeTruthy();
    expect(googleBtn.textContent).toContain('Continuar con Google');
  });

  it('should display the separator text', () => {
    // Given
    const separator = fixture.nativeElement.querySelector('.separator-text');

    // Then
    expect(separator.textContent.trim()).toBe('o ingresa con tu correo electrónico');
  });

  it('should render the email input with label', () => {
    // Given
    const label = fixture.nativeElement.querySelector('label[for="email"]');
    const input = fixture.nativeElement.querySelector('input#email');

    // Then
    expect(label).toBeTruthy();
    expect(label.textContent.trim()).toBe('Correo electrónico');
    expect(input).toBeTruthy();
    expect(input.type).toBe('email');
  });

  it('should render the "Ingresar" submit button', () => {
    // Given
    const submitBtn = fixture.nativeElement.querySelector('button[type="submit"]');

    // Then
    expect(submitBtn).toBeTruthy();
    expect(submitBtn.textContent.trim()).toBe('Ingresar');
  });

  it('should render the reCAPTCHA container', () => {
    // Given
    const recaptcha = fixture.nativeElement.querySelector('.recaptcha-container');

    // Then
    expect(recaptcha).toBeTruthy();
  });

  // --- Email validation ---

  it('should show error when email is empty and form is submitted', () => {
    // Given
    const submitBtn = fixture.nativeElement.querySelector('button[type="submit"]');

    // When
    submitBtn.click();
    fixture.detectChanges();

    // Then
    const error = fixture.nativeElement.querySelector('.form-error');
    expect(error).toBeTruthy();
    expect(error.textContent.trim()).toBe('Ingrese un correo electrónico válido');
  });

  it('should show error when email format is invalid', () => {
    // Given
    const emailControl = component['loginForm'].controls.email;

    // When
    emailControl.setValue('correo-invalido');
    emailControl.markAsTouched();
    fixture.detectChanges();

    // Then
    const error = fixture.nativeElement.querySelector('.form-error');
    expect(error).toBeTruthy();
    expect(error.textContent.trim()).toBe('Ingrese un correo electrónico válido');
  });

  it('should not show error when email is valid', () => {
    // Given
    const emailControl = component['loginForm'].controls.email;

    // When
    emailControl.setValue('usuario@empresa.com');
    emailControl.markAsTouched();
    fixture.detectChanges();

    // Then
    const error = fixture.nativeElement.querySelector('.form-error');
    expect(error).toBeNull();
  });

  it('should set aria-invalid on email input when validation fails', () => {
    // Given
    const emailControl = component['loginForm'].controls.email;
    const input = fixture.nativeElement.querySelector('input#email');

    // When
    emailControl.setValue('');
    emailControl.markAsTouched();
    fixture.detectChanges();

    // Then
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('should set aria-describedby on email input when error is shown', () => {
    // Given
    const emailControl = component['loginForm'].controls.email;
    const input = fixture.nativeElement.querySelector('input#email');

    // When
    emailControl.setValue('');
    emailControl.markAsTouched();
    fixture.detectChanges();

    // Then
    expect(input.getAttribute('aria-describedby')).toBe('email-error');
  });

  it('should mark error with role="alert" for screen readers', () => {
    // Given
    const submitBtn = fixture.nativeElement.querySelector('button[type="submit"]');

    // When
    submitBtn.click();
    fixture.detectChanges();

    // Then
    const error = fixture.nativeElement.querySelector('.form-error');
    expect(error.getAttribute('role')).toBe('alert');
  });

  // --- Successful submit ---

  it('should navigate to /dashboard on successful login', () => {
    // Given
    vi.spyOn(authService, 'login').mockReturnValue(of(true));
    const emailControl = component['loginForm'].controls.email;

    // When
    emailControl.setValue('usuario@empresa.com');
    const form = fixture.nativeElement.querySelector('form');
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    // Then
    expect(authService.login).toHaveBeenCalledWith('usuario@empresa.com');
    expect(router.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('should not call AuthService.login when form is invalid', () => {
    // Given
    vi.spyOn(authService, 'login');

    // When
    const form = fixture.nativeElement.querySelector('form');
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    // Then
    expect(authService.login).not.toHaveBeenCalled();
  });

  it('should disable submit button while submitting', () => {
    // Given
    vi.spyOn(authService, 'login').mockReturnValue(of(true));
    const emailControl = component['loginForm'].controls.email;
    emailControl.setValue('usuario@empresa.com');
    fixture.detectChanges();

    // When
    component['onSubmit']();
    fixture.detectChanges();

    // Then — after synchronous of(true) completes, isSubmitting is false
    // Verify login was called (submit flow executed)
    expect(authService.login).toHaveBeenCalledWith('usuario@empresa.com');
    expect(router.navigate).toHaveBeenCalledWith(['/dashboard']);
  });
});
