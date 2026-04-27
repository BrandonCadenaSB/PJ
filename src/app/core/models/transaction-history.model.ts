/**
 * Item individual del historial de transacciones.
 * Mapea la estructura exacta que retorna el backend en data.data[].
 *
 * Ejemplo:
 * {
 *   "transactionId": 15001744,
 *   "amount": 2401245.000,
 *   "paymentMethod": "Pago Tarjeta",
 *   "authorizationCode": "****3624",
 *   "statusDescription": "APROBADO",
 *   "creationDate": "06/04/2026"
 * }
 */
export interface TransactionHistoryItem {
  /** Identificador numérico de la transacción. */
  transactionId: number;
  /** Valor de la transacción (puede tener decimales .000). */
  amount: number;
  /** Método de pago: "Pago Tarjeta", "Pago PSE", "Codigo de barras", etc. */
  paymentMethod: string;
  /** Código de autorización enmascarado (puede ser null). */
  authorizationCode: string | null;
  /** Estado descriptivo: "APROBADO", "RECHAZADO", etc. */
  statusDescription: string;
  /** Fecha de creación en formato dd/MM/yyyy. */
  creationDate: string;
}

/**
 * Wrapper de la paginación dentro de data.
 */
export interface TransactionHistoryData {
  /** Total de registros disponibles. */
  total: number;
  /** Array de transacciones. */
  data: TransactionHistoryItem[];
}

/**
 * Respuesta completa del endpoint
 * GET /persona-juridica/transaction-history
 *
 * Estructura:
 * {
 *   resultCode: 1,
 *   message: "...",
 *   data: { total: 151, data: [...] },
 *   timestamp: "...",
 *   error: false,
 *   success: true
 * }
 */
export interface TransactionHistoryResponse {
  /** Código de resultado (1 = éxito). */
  resultCode: number;
  /** Mensaje descriptivo del resultado. */
  message: string;
  /** Datos paginados con total y array de transacciones. */
  data: TransactionHistoryData;
  /** Timestamp de la respuesta en formato ISO 8601. */
  timestamp: string;
  /** Indica si hubo error. */
  error: boolean;
  /** Indica si la operación fue exitosa. */
  success: boolean;
}
