/**
 * Representa una póliza en la cartera del usuario.
 * Corresponde a un producto de seguro vigente, vencido o cancelado
 * asociado a la empresa del usuario autenticado.
 */
export interface Poliza {
  /** Identificador único de la póliza. */
  id: string;
  /** Número de póliza visible en la tabla de cartera. */
  numeroPoliza: string;
  /** Ramo o línea de seguro (e.g., "Vida", "Generales"). */
  ramo: string;
  /** Fecha de vencimiento en formato ISO 8601. */
  fechaVencimiento: string;
  /** Valor monetario de la póliza en pesos colombianos. */
  valor: number;
  /** Estado actual de la póliza. */
  estado: 'vigente' | 'vencida' | 'cancelada';
}
