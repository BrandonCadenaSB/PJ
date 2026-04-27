/**
 * Representa un registro de pago en el historial de pagos.
 * Contiene la información de una transacción realizada
 * por la empresa del usuario autenticado.
 */
export interface Pago {
  /** Identificador único del pago. */
  id: string;
  /** Fecha del pago en formato ISO 8601. */
  fecha: string;
  /** Referencia única del pago. */
  referencia: string;
  /** Código de autorización CUS de la transacción. */
  autorizacionCus: string;
  /** Método de pago utilizado (e.g., "PSE", "Tarjeta de crédito"). */
  metodoPago: string;
  /** Valor del pago en pesos colombianos. */
  valor: number;
  /** Estado de la transacción. */
  estado: 'aprobado' | 'rechazado';
}

/**
 * Item de acceso rápido mostrado en el dashboard.
 * Cada item representa un módulo del portal con su ruta de navegación.
 */
export interface QuickAccessItem {
  /** Título del acceso rápido. */
  titulo: string;
  /** Descripción breve del módulo. */
  descripcion: string;
  /** Clase de ícono PrimeIcons (e.g., "pi pi-file"). */
  icono: string;
  /** Ruta de navegación del módulo. */
  ruta: string;
}

/**
 * Tarjeta promocional mostrada en el carrusel del dashboard.
 * Contiene información visual y un enlace de acción.
 */
export interface PromoCard {
  /** Identificador único de la tarjeta promocional. */
  id: string;
  /** URL de la imagen superior de la tarjeta. */
  imagenUrl: string;
  /** Título de la promoción. */
  titulo: string;
  /** Descripción de la promoción. */
  descripcion: string;
  /** URL de destino al hacer clic en "Ver más". */
  linkUrl: string;
}
