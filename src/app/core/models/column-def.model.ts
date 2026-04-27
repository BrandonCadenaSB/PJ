/**
 * Definición de columna para tablas PrimeNG y el serializador de tablas.
 * Describe la estructura, comportamiento y formato de cada columna
 * en las tablas de cartera e historial de pagos.
 */
export interface ColumnDef {
  /** Nombre del campo en el objeto de datos (e.g., "numeroPoliza"). */
  field: string;
  /** Texto de la cabecera de la columna. */
  header: string;
  /** Indica si la columna permite ordenamiento. */
  sortable?: boolean;
  /** Indica si la columna permite filtrado en cabecera. */
  filterable?: boolean;
  /** Pipe de transformación a aplicar al valor de la celda. */
  pipe?: 'currencyCop' | 'maskData' | 'date';
}
