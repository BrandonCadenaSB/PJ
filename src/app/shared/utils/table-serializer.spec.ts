import { describe, it, expect } from 'vitest';
import { ColumnDef } from '../../core/models/column-def.model';
import { serializeTableToCSV, deserializeCSVToTable } from './table-serializer';

const sampleColumns: ColumnDef[] = [
  { field: 'nombre', header: 'Nombre' },
  { field: 'valor', header: 'Valor' },
  { field: 'estado', header: 'Estado' },
];

describe('serializeTableToCSV', () => {
  it('should generate CSV with headers from column definitions', () => {
    // Given
    const data: Record<string, unknown>[] = [];

    // When
    const csv = serializeTableToCSV(data, sampleColumns);

    // Then
    expect(csv).toBe('Nombre,Valor,Estado');
  });

  it('should serialize data rows with correct field values', () => {
    // Given
    const data = [
      { nombre: 'Póliza A', valor: 1000, estado: 'vigente' },
      { nombre: 'Póliza B', valor: 2500, estado: 'vencida' },
    ];

    // When
    const csv = serializeTableToCSV(data, sampleColumns);

    // Then
    const lines = csv.split('\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe('Nombre,Valor,Estado');
    expect(lines[1]).toBe('Póliza A,1000,vigente');
    expect(lines[2]).toBe('Póliza B,2500,vencida');
  });

  it('should escape values containing commas', () => {
    // Given
    const data = [{ nombre: 'Ramo A, Subramo B', valor: 100, estado: 'vigente' }];

    // When
    const csv = serializeTableToCSV(data, sampleColumns);

    // Then
    expect(csv).toContain('"Ramo A, Subramo B"');
  });

  it('should escape values containing double quotes', () => {
    // Given
    const data = [{ nombre: 'Póliza "Premium"', valor: 500, estado: 'vigente' }];

    // When
    const csv = serializeTableToCSV(data, sampleColumns);

    // Then
    expect(csv).toContain('"Póliza ""Premium"""');
  });

  it('should escape values containing newlines', () => {
    // Given
    const data = [{ nombre: 'Línea 1\nLínea 2', valor: 300, estado: 'vigente' }];

    // When
    const csv = serializeTableToCSV(data, sampleColumns);

    // Then
    expect(csv).toContain('"Línea 1\nLínea 2"');
  });

  it('should handle null and undefined values as empty strings', () => {
    // Given
    const data = [{ nombre: null, valor: undefined, estado: 'vigente' }];

    // When
    const csv = serializeTableToCSV(data as unknown as Record<string, unknown>[], sampleColumns);

    // Then
    const lines = csv.split('\n');
    expect(lines[1]).toBe(',,vigente');
  });

  it('should handle missing fields as empty strings', () => {
    // Given
    const data = [{ nombre: 'Test' } as Record<string, unknown>];

    // When
    const csv = serializeTableToCSV(data, sampleColumns);

    // Then
    const lines = csv.split('\n');
    expect(lines[1]).toBe('Test,,');
  });
});

describe('deserializeCSVToTable', () => {
  it('should return empty array for CSV with only headers', () => {
    // Given
    const csv = 'Nombre,Valor,Estado';

    // When
    const result = deserializeCSVToTable(csv, sampleColumns);

    // Then
    expect(result).toEqual([]);
  });

  it('should return empty array for empty CSV', () => {
    // Given
    const csv = '';

    // When
    const result = deserializeCSVToTable(csv, sampleColumns);

    // Then
    expect(result).toEqual([]);
  });

  it('should deserialize CSV rows into objects with correct field names', () => {
    // Given
    const csv = 'Nombre,Valor,Estado\nPóliza A,1000,vigente\nPóliza B,2500,vencida';

    // When
    const result = deserializeCSVToTable<Record<string, string>>(csv, sampleColumns);

    // Then
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ nombre: 'Póliza A', valor: '1000', estado: 'vigente' });
    expect(result[1]).toEqual({ nombre: 'Póliza B', valor: '2500', estado: 'vencida' });
  });

  it('should unescape values with commas', () => {
    // Given
    const csv = 'Nombre,Valor,Estado\n"Ramo A, Subramo B",100,vigente';

    // When
    const result = deserializeCSVToTable<Record<string, string>>(csv, sampleColumns);

    // Then
    expect(result[0]['nombre']).toBe('Ramo A, Subramo B');
  });

  it('should unescape values with double quotes', () => {
    // Given
    const csv = 'Nombre,Valor,Estado\n"Póliza ""Premium""",500,vigente';

    // When
    const result = deserializeCSVToTable<Record<string, string>>(csv, sampleColumns);

    // Then
    expect(result[0]['nombre']).toBe('Póliza "Premium"');
  });

  it('should handle fields with fewer columns than expected', () => {
    // Given
    const csv = 'Nombre,Valor,Estado\nSolo nombre';

    // When
    const result = deserializeCSVToTable<Record<string, string>>(csv, sampleColumns);

    // Then
    expect(result[0]).toEqual({ nombre: 'Solo nombre', valor: '', estado: '' });
  });
});

describe('round-trip consistency', () => {
  it('should satisfy deserialize(serialize(data)) ≈ data for simple values', () => {
    // Given
    const data = [
      { nombre: 'Póliza A', valor: '1000', estado: 'vigente' },
      { nombre: 'Póliza B', valor: '2500', estado: 'vencida' },
    ];

    // When
    const csv = serializeTableToCSV(data, sampleColumns);
    const result = deserializeCSVToTable<Record<string, string>>(csv, sampleColumns);

    // Then
    expect(result).toEqual(data);
  });

  it('should satisfy round-trip for values with special characters', () => {
    // Given
    const data = [
      { nombre: 'Ramo A, Subramo B', valor: '"especial"', estado: 'Línea 1\nLínea 2' },
    ];

    // When
    const csv = serializeTableToCSV(data, sampleColumns);
    const result = deserializeCSVToTable<Record<string, string>>(csv, sampleColumns);

    // Then
    expect(result).toEqual(data);
  });

  it('should satisfy round-trip for empty data', () => {
    // Given
    const data: Record<string, string>[] = [];

    // When
    const csv = serializeTableToCSV(data, sampleColumns);
    const result = deserializeCSVToTable<Record<string, string>>(csv, sampleColumns);

    // Then
    expect(result).toEqual(data);
  });
});
