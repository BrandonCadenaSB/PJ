import { Environment } from './environment';

/**
 * Configuración de entorno para desarrollo local.
 * API apunta al backend de Persona Jurídica.
 *
 * NOTA: La URL base se configura en el archivo .env de la raíz del proyecto.
 * Actualizar apiBaseUrl aquí si cambia la URL del backend.
 */
export const environment: Environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/persona-juridica',
  tenantId: 'dev-tenant-001',
  recaptchaSiteKey: '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI',
  features: {
    transferencias: false,
    adminUsuarios: false,
  },
};
