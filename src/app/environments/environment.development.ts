import { Environment } from './environment';

/**
 * Configuración de entorno para desarrollo local.
 * API apunta a localhost, features deshabilitadas.
 */
export const environment: Environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/api/v1',
  tenantId: 'dev-tenant-001',
  recaptchaSiteKey: '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI',
  features: {
    transferencias: false,
    adminUsuarios: false,
  },
};
