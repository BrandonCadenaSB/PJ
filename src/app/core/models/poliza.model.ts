/**
 * Representa una póliza en la cartera del usuario.
 * Campos alineados con el diseño Figma de la tabla de cartera.
 *
 * Columnas Figma: Categoría | Póliza principal | Póliza ↕ |
 * Documento del asegurado ↕ | Consecutivo | Inicio de vigencia | Valor
 */
export interface Poliza {
  /** Identificador único de la póliza. */
  id: string;
  /** Categoría o ramo del seguro (e.g., "Autos", "Vida", "Salud"). */
  categoria: string;
  /** Número de póliza principal (se muestra como link verde). */
  polizaPrincipal: string;
  /** Número de póliza secundario / certificado. */
  poliza: string;
  /** Documento de identidad del asegurado. */
  documentoAsegurado: string;
  /** Número consecutivo de la póliza. */
  consecutivo: string;
  /** Fecha de inicio de vigencia (formato dd/MM/yyyy). */
  inicioVigencia: string;
  /** Valor monetario de la póliza en pesos colombianos. */
  valor: number;
}
