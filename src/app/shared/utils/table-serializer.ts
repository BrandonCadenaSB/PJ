/**
 * Utilidades de serialización y deserialización de datos de tabla a formato CSV.
 *
 * Genera CSV con cabeceras derivadas de las definiciones de columna (ColumnDef).
 * Maneja correctamente valores con comas, comillas dobles y saltos de línea
 * mediante escape estándar RFC 4180.
 *
 * Propiedad de ida y vuelta:
 *   deserializeCSVToTable(serializeTableToCSV(data, cols), cols) ≈ data
 *
 * Todos los valores se serializan como strings y se deserializan como strings.
 * Los consumidores deben aplicar transformaciones de tipo si es necesario.
 */

import { ColumnDef } from '../../core/models/column-def.model';

/**
 * Escapa un valor para inclusión segura en una celda CSV (RFC 4180).
 *
 * Si el valor contiene comas, comillas dobles o saltos de línea,
 * se envuelve entre comillas dobles y se duplican las comillas internas.
 *
 * @param value - Valor a escapar.
 * @returns Valor escapado listo para CSV.
 */
function escapeCSVField(value: string): string {
  if (value.includes('"') || value.includes(',') || value.includes('\n') || value.includes('\r')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Desescapa un campo CSV previamente escapado (RFC 4180).
 *
 * Remueve las comillas dobles envolventes y restaura las comillas internas
 * duplicadas a comillas simples.
 *
 * @param field - Campo CSV potencialmente escapado.
 * @returns Valor original sin escape.
 */
function unescapeCSVField(field: string): string {
  if (field.startsWith('"') && field.endsWith('"')) {
    return field.slice(1, -1).replace(/""/g, '"');
  }
  return field;
}

/**
 * Divide una línea CSV en campos respetando comillas (RFC 4180).
 *
 * Maneja correctamente comas y saltos de línea dentro de campos entrecomillados.
 *
 * @param line - Línea CSV a dividir.
 * @returns Array de campos sin escapar.
 */
function parseCSVLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;
  let i = 0;

  while (i < line.length) {
    const char = line[i];

    if (inQuotes) {
      if (char === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i += 2;
        } else {
          inQuotes = false;
          i++;
        }
      } else {
        current += char;
        i++;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
        i++;
      } else if (char === ',') {
        fields.push(current);
        current = '';
        i++;
      } else {
        current += char;
        i++;
      }
    }
  }

  fields.push(current);
  return fields;
}

/**
 * Divide un string CSV completo en registros (filas) respetando
 * saltos de línea dentro de campos entrecomillados.
 *
 * @param csv - Contenido CSV completo.
 * @returns Array de líneas CSV lógicas.
 */
function splitCSVRecords(csv: string): string[] {
  const records: string[] = [];
  let current = '';
  let inQuotes = false;
  let i = 0;

  while (i < csv.length) {
    const char = csv[i];

    if (inQuotes) {
      if (char === '"') {
        if (i + 1 < csv.length && csv[i + 1] === '"') {
          current += '""';
          i += 2;
        } else {
          inQuotes = false;
          current += char;
          i++;
        }
      } else {
        current += char;
        i++;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
        current += char;
        i++;
      } else if (char === '\r' && i + 1 < csv.length && csv[i + 1] === '\n') {
        records.push(current);
        current = '';
        i += 2;
      } else if (char === '\n') {
        records.push(current);
        current = '';
        i++;
      } else {
        current += char;
        i++;
      }
    }
  }

  if (current.length > 0) {
    records.push(current);
  }

  return records;
}

/**
 * Serializa un array de objetos a formato CSV usando las definiciones de columna.
 *
 * La primera fila contiene las cabeceras (ColumnDef.header).
 * Cada fila subsiguiente contiene los valores de los campos (ColumnDef.field)
 * convertidos a string y escapados según RFC 4180.
 *
 * @param data - Array de objetos a serializar.
 * @param columns - Definiciones de columna que determinan qué campos incluir y en qué orden.
 * @returns String CSV con cabeceras y datos.
 *
 * @example
 * const data = [{ nombre: 'Póliza A', valor: 1000 }];
 * const cols: ColumnDef[] = [
 *   { field: 'nombre', header: 'Nombre' },
 *   { field: 'valor', header: 'Valor' },
 * ];
 * serializeTableToCSV(data, cols);
 * // "Nombre,Valor\nnombre,1000"
 */
export function serializeTableToCSV<T extends Record<string, unknown>>(
  data: T[],
  columns: ColumnDef[],
): string {
  const headerRow = columns.map((col) => escapeCSVField(col.header)).join(',');

  const dataRows = data.map((row) =>
    columns
      .map((col) => {
        const value = row[col.field];
        const stringValue = value == null ? '' : String(value);
        return escapeCSVField(stringValue);
      })
      .join(','),
  );

  return [headerRow, ...dataRows].join('\n');
}

/**
 * Deserializa un string CSV a un array de objetos usando las definiciones de columna.
 *
 * La primera fila del CSV se trata como cabeceras y se ignora.
 * Los valores se asignan a los campos definidos en ColumnDef.field
 * en el mismo orden que las columnas.
 *
 * @param csv - String CSV con cabeceras y datos.
 * @param columns - Definiciones de columna que determinan el mapeo campo-posición.
 * @returns Array de objetos reconstruidos desde el CSV.
 *
 * @example
 * const csv = "Nombre,Valor\nPóliza A,1000";
 * const cols: ColumnDef[] = [
 *   { field: 'nombre', header: 'Nombre' },
 *   { field: 'valor', header: 'Valor' },
 * ];
 * deserializeCSVToTable(csv, cols);
 * // [{ nombre: 'Póliza A', valor: '1000' }]
 */
export function deserializeCSVToTable<T>(
  csv: string,
  columns: ColumnDef[],
): T[] {
  const records = splitCSVRecords(csv);

  if (records.length <= 1) {
    return [];
  }

  const dataRecords = records.slice(1);

  return dataRecords.map((record) => {
    const fields = parseCSVLine(record);
    const obj: Record<string, string> = {};

    columns.forEach((col, index) => {
      obj[col.field] = index < fields.length ? fields[index] : '';
    });

    return obj as T;
  });
}
