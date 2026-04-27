/**
 * Valores emitidos por el componente FiltroBarra al ejecutar una búsqueda.
 * Representa el estado actual de los filtros aplicados por el usuario.
 */
export interface FiltroBarraValues {
  /** Texto de búsqueda libre ingresado por el usuario. */
  texto: string;
  /** Categoría seleccionada en el dropdown (null si no se seleccionó). */
  categoria: string | null;
  /** Fecha seleccionada en el calendario (null si no se seleccionó). */
  fecha: Date | null;
}

/**
 * Item de dropdown compatible con PrimeNG SelectItem.
 * Usado en la barra de filtros y otros componentes con selección.
 */
export interface SelectItem {
  /** Texto visible en el dropdown. */
  label: string;
  /** Valor asociado al item. */
  value: string;
}

/**
 * Estructura interna de detalle de error HTTP para logging.
 * Registra información técnica del error sin exponerla al usuario.
 */
export interface HttpErrorDetail {
  /** Código de estado HTTP del error. */
  statusCode: number;
  /** Mensaje descriptivo del error. */
  message: string;
  /** ID de correlación para trazabilidad (opcional). */
  correlationId?: string;
  /** Marca de tiempo del error en formato ISO 8601. */
  timestamp: string;
  /** Ruta del endpoint que generó el error. */
  path: string;
}
