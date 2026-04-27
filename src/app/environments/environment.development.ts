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
  apiBaseUrl: 'https://60el68f9g9.execute-api.us-east-1.amazonaws.com/dev/api/v1/commercialManagement',
  tenantId: 'dev-tenant-001',
  recaptchaSiteKey: '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI',
  features: {
    transferencias: false,
    adminUsuarios: false,
  },
};
