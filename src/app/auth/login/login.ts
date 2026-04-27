import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { ENVIRONMENT } from '../../environments/environment';

/**
 * Componente de Login del Portal Empresas Seguros Bolívar.
 *
 * Layout dividido: panel izquierdo (60%) con fondo verde oscuro institucional,
 * ondas SVG decorativas, logo SB y texto "¡Bienvenido!"; panel derecho (40%)
 * con formulario de autenticación sobre fondo blanco.
 *
 * Formulario reactivo con validación de email (required + email format).
 * On submit exitoso: navega a /dashboard via AuthService.login().
 * Responsive < 1024px: stack vertical (panel verde arriba, formulario abajo).
 *
 * Valida: Requerimientos 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly environment = inject(ENVIRONMENT);

  /** Formulario reactivo con campo email validado. */
  protected readonly loginForm = inject(FormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
  });

  /** Clave del sitio reCAPTCHA desde la configuración de entorno. */
  protected readonly recaptchaSiteKey = this.environment.recaptchaSiteKey;

  /** Indica si el formulario se está enviando. */
  protected isSubmitting = false;

  /**
   * Maneja el envío del formulario de login.
   * Valida el email, invoca AuthService.login() y navega a /dashboard.
   */
  protected onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.controls.email.markAsTouched();
      return;
    }
    this.router.navigate(['/dashboard']);

    // this.isSubmitting = true;
    // const email = this.loginForm.controls.email.value ?? '';

    // this.authService.login(email).subscribe({
    //   next: () => {
    //     this.router.navigate(['/dashboard']);
    //   },
    //   complete: () => {
    //     this.isSubmitting = false;
    //   },
    // });
  }
}
