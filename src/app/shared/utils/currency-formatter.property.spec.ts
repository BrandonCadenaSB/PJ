import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { formatCurrency, parseCurrency } from './currency-formatter';

/**
 * Property-based tests para currency-formatter.
 *
 * Validates: Requirements 10.2
 */
describe('currency-formatter property tests', () => {
  /**
   * Property 1: Round-trip consistency — formatCurrency → parseCurrency produce el valor original.
   *
   * Para todo entero positivo n, se cumple:
   *   parseCurrency(formatCurrency(n)) === n
   *
   * **Validates: Requirements 10.2**
   */
  it('round-trip: parseCurrency(formatCurrency(n)) === n for all positive integers', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0 }),
        (n: number) => {
          const formatted = formatCurrency(n);
          const parsed = parseCurrency(formatted);
          expect(parsed).toBe(n);
        },
      ),
      { numRuns: 1000 },
    );
  });
});
