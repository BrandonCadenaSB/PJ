import { Environment } from './environment';

/**
 * Configuración de entorno para producción.
 * API apunta al servidor de producción, todas las features habilitadas.
 */
export const environment: Environment = {
  production: true,
  apiBaseUrl: 'https://api.segurosbolivar.com/api/v1',
  tenantId: 'prod-tenant-001',
  recaptchaSiteKey: '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI',
  features: {
    transferencias: true,
    adminUsuarios: true,
  },
};
