import { describe, it, expect } from 'vitest';
import { MaskDataPipe } from './mask-data.pipe';

/**
 * Unit tests para MaskDataPipe.
 *
 * Verifica el enmascaramiento de datos sensibles: cadenas cortas (≤4),
 * cadenas largas, y el parámetro visibleChars personalizado.
 *
 * Validates: Requirements 12.1, 12.2, 12.3
 */
describe('MaskDataPipe', () => {
  const pipe = new MaskDataPipe();

  describe('cadenas cortas (longitud ≤ 4)', () => {
    it('should return the original string when length equals 4', () => {
      // Given
      const value = '1234';

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toBe('1234');
    });

    it('should return the original string when length is less than 4', () => {
      // Given
      const value = 'AB';

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toBe('AB');
    });

    it('should return the original string when length is 1', () => {
      // Given
      const value = 'X';

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toBe('X');
    });

    it('should return empty string for empty input', () => {
      // Given
      const value = '';

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toBe('');
    });
  });

  describe('cadenas largas (longitud > 4)', () => {
    it('should mask all but last 4 characters with asterisks', () => {
      // Given
      const value = '123456789012';

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toBe('********9012');
    });

    it('should mask a 5-character string leaving last 4 visible', () => {
      // Given
      const value = 'ABCDE';

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toBe('*BCDE');
    });

    it('should preserve the total length of the string', () => {
      // Given
      const value = '9876543210';

      // When
      const result = pipe.transform(value);

      // Then
      expect(result.length).toBe(value.length);
    });

    it('should mask account numbers in format ****1234', () => {
      // Given — cuenta receptora
      const value = '00112233445566';

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toBe('**********5566');
      expect(result.slice(-4)).toBe('5566');
    });
  });

  describe('parámetro visibleChars personalizado', () => {
    it('should show last 6 characters when visibleChars is 6', () => {
      // Given
      const value = '123456789012';

      // When
      const result = pipe.transform(value, 6);

      // Then
      expect(result).toBe('******789012');
    });

    it('should show last 2 characters when visibleChars is 2', () => {
      // Given
      const value = '123456789012';

      // When
      const result = pipe.transform(value, 2);

      // Then
      expect(result).toBe('**********12');
    });

    it('should return original string when visibleChars equals string length', () => {
      // Given
      const value = 'ABCD';

      // When
      const result = pipe.transform(value, 4);

      // Then
      expect(result).toBe('ABCD');
    });

    it('should return original string when visibleChars exceeds string length', () => {
      // Given
      const value = 'AB';

      // When
      const result = pipe.transform(value, 5);

      // Then
      expect(result).toBe('AB');
    });

    it('should mask all but last 1 character when visibleChars is 1', () => {
      // Given
      const value = 'SECRET';

      // When
      const result = pipe.transform(value, 1);

      // Then
      expect(result).toBe('*****T');
    });
  });

  describe('valores falsy', () => {
    it('should handle null-like falsy values gracefully', () => {
      // Given
      const value = null as unknown as string;

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toBeFalsy();
    });

    it('should handle undefined-like falsy values gracefully', () => {
      // Given
      const value = undefined as unknown as string;

      // When
      const result = pipe.transform(value);

      // Then
      expect(result).toBeFalsy();
    });
  });
});
