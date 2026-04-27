import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { MaskDataPipe } from './mask-data.pipe';

/**
 * Property-based tests para MaskDataPipe.
 *
 * Validates: Requirements 12.3
 */
describe('MaskDataPipe property tests', () => {
  const pipe = new MaskDataPipe();

  /**
   * Property 3: Mask preserves visible chars — el resultado tiene exactamente
   * 4 caracteres visibles (los últimos 4 del input) y el resto asteriscos.
   *
   * Para toda cadena con longitud >= 5:
   *   - result.length === input.length
   *   - result.slice(-4) === input.slice(-4)
   *   - result.slice(0, -4) consiste únicamente en asteriscos
   *
   * **Validates: Requirements 12.3**
   */
  it('mask preserves visible chars: result has exactly 4 visible characters and the rest asterisks', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 5 }),
        (input: string) => {
          const result = pipe.transform(input);

          // La longitud del resultado es igual a la longitud original
          expect(result.length).toBe(input.length);

          // Los últimos 4 caracteres son iguales a los últimos 4 del input
          expect(result.slice(-4)).toBe(input.slice(-4));

          // El prefijo enmascarado consiste únicamente en asteriscos
          const maskedPart = result.slice(0, -4);
          expect(maskedPart).toBe('*'.repeat(input.length - 4));
        },
      ),
      { numRuns: 1000 },
    );
  });
});
