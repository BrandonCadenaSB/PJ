import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { ColumnDef } from '../../core/models/column-def.model';
import { serializeTableToCSV, deserializeCSVToTable } from './table-serializer';

/**
 * Property-based tests para table-serializer.
 *
 * Validates: Requirements 10.6
 */
describe('table-serializer property tests', () => {
  /** Conjunto fijo de columnas para los tests de propiedad. */
  const fixedColumns: ColumnDef[] = [
    { field: 'nombre', header: 'Nombre' },
    { field: 'valor', header: 'Valor' },
    { field: 'estado', header: 'Estado' },
  ];

  /**
   * Generador de valores string seguros para CSV.
   * Incluye caracteres especiales que el serializador debe manejar:
   * comas, comillas dobles y saltos de línea.
   * Excluye \r ya que el serializador normaliza saltos de línea.
   */
  const safeStringArb = fc.string({ minLength: 0, maxLength: 30 })
    .map((s) => s.replace(/\r/g, ''));

  /**
   * Generador de una fila de datos como objeto con los campos de fixedColumns.
   * Todos los valores son strings, ya que CSV serializa todo como texto.
   */
  const rowArb = fc.record({
    nombre: safeStringArb,
    valor: safeStringArb,
    estado: safeStringArb,
  });

  /**
   * Property 2: Round-trip consistency — serialize → deserialize produce datos equivalentes.
   *
   * Para todo array de objetos con valores string:
   *   deserializeCSVToTable(serializeTableToCSV(data, cols), cols) === data
   *
   * **Validates: Requirements 10.6**
   */
  it('round-trip: deserializeCSVToTable(serializeTableToCSV(data, cols), cols) equals data', () => {
    fc.assert(
      fc.property(
        fc.array(rowArb, { minLength: 0, maxLength: 20 }),
        (data: Record<string, string>[]) => {
          // When
          const csv = serializeTableToCSV(data, fixedColumns);
          const result = deserializeCSVToTable<Record<string, string>>(csv, fixedColumns);

          // Then
          expect(result).toEqual(data);
        },
      ),
      { numRuns: 1000 },
    );
  });
});
