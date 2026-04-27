import { describe, it, expect } from 'vitest';
import { CurrencyCopPipe } from './currency-cop.pipe';
import { formatCurrency } from '../utils/currency-formatter';

/**
 * Unit tests para CurrencyCopPipe.
 *
 * El pipe delega a formatCurrency() del utilitario currency-formatter.ts.
 * Estos tests verifican que el pipe transforma correctamente valores
 * positivos, cero y negativos al formato COP.
 *
 * Validates: Requirements 10.1, 10.2, 10.3, 10.4
 */
describe('CurrencyCopPipe', () => {
  const pipe = new CurrencyCopPipe();

  describe('valores positivos', () => {
    it('should format a large positive value with dot as thousands separator', () => {
      // Given
      const value = 1250000;

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toContain('1.250.000');
    });

    it('should format a value at the thousands boundary', () => {
      // Given
      const value = 1000;

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toContain('1.000');
    });

    it('should format a small positive value without thousands separator', () => {
      // Given
      const value = 500;

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toContain('500');
    });

    it('should format a single digit value', () => {
      // Given
      const value = 7;

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toContain('7');
    });
  });

  describe('valor cero', () => {
    it('should format zero correctly', () => {
      // Given
      const value = 0;

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toContain('0');
    });
  });

  describe('valores negativos', () => {
    it('should format a negative value with "-" prefix', () => {
      // Given
      const value = -500000;

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toContain('500.000');
      expect(result.startsWith('-')).toBe(true);
    });

    it('should format a small negative value', () => {
      // Given
      const value = -1;

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toContain('1');
      expect(result.startsWith('-')).toBe(true);
    });

    it('should format a large negative value with thousands separators', () => {
      // Given
      const value = -999999999;

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toContain('999.999.999');
      expect(result.startsWith('-')).toBe(true);
    });
  });

  describe('consistencia con formatCurrency', () => {
    it('should produce the same output as formatCurrency for representative values', () => {
      // Given
      const values = [0, 1, 999, 1000, 1250000, -500000, -1];

      // When / Then
      for (const value of values) {
        expect(pipe.transform(value)).toBe(formatCurrency(value));
      }
    });
  });
});
