import { InjectionToken } from '@angular/core';

/**
 * Interfaz de configuración de entorno.
 * Define la estructura de las variables de entorno para cada ambiente
 * (desarrollo, staging, producción).
 */
export interface Environment {
  /** Indica si el entorno es de producción. */
  production: boolean;
  /** URL base para todas las peticiones al API REST. */
  apiBaseUrl: string;
  /** Identificador del tenant para el header X-Tenant-Id. */
  tenantId: string;
  /** Clave del sitio reCAPTCHA para validación en login. */
  recaptchaSiteKey: string;
  /** Feature flags para habilitar/deshabilitar funcionalidades. */
  features: {
    transferencias: boolean;
    adminUsuarios: boolean;
  };
}

/**
 * InjectionToken para inyectar la configuración de entorno
 * en servicios y componentes via inject(ENVIRONMENT).
 */
export const ENVIRONMENT = new InjectionToken<Environment>('environment');
