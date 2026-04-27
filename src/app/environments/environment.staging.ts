import { Environment } from './environment';

/**
 * Configuración de entorno para staging.
 * API apunta al servidor de staging, transferencias habilitadas.
 */
export const environment: Environment = {
  production: false,
  apiBaseUrl: 'https://staging-api.segurosbolivar.com/api/v1',
  tenantId: 'stg-tenant-001',
  recaptchaSiteKey: '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI',
  features: {
    transferencias: true,
    adminUsuarios: false,
  },
};
