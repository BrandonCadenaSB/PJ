/**
 * Representa un finanseguro en la cartera del usuario.
 * Corresponde a un crédito asociado a un seguro, con datos
 * sensibles que se enmascaran en la interfaz de usuario.
 */
export interface Finanseguro {
  /** Identificador único del finanseguro. */
  id: string;
  /** Número de crédito (se enmascara en la UI con MaskDataPipe). */
  numeroCredito: string;
  /** Ramo o línea de seguro. */
  ramo: string;
  /** Fecha de vencimiento en formato ISO 8601. */
  fechaVencimiento: string;
  /** Valor monetario en pesos colombianos. */
  valor: number;
  /** Estado actual del finanseguro. */
  estado: 'vigente' | 'vencida';
  /** Cuenta receptora (se enmascara en la UI con MaskDataPipe). */
  cuentaReceptora: string;
}
