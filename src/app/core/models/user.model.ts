/**
 * Representa un usuario autenticado del portal.
 * Corresponde a una persona jurídica (empresa) que accede
 * al Portal Empresas Seguros Bolívar.
 */
export interface User {
  /** Identificador único del usuario. */
  id: string;
  /** Correo electrónico del usuario. */
  email: string;
  /** Nombre completo del usuario. */
  nombre: string;
  /** Razón social de la empresa. */
  empresa: string;
  /** NIT de la empresa. */
  nit: string;
  /** URL del avatar del usuario (opcional). */
  avatarUrl?: string;
}
