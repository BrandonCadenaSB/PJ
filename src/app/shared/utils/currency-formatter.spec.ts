import { describe, it, expect } from 'vitest';
import { formatCurrency, parseCurrency } from './currency-formatter';

describe('formatCurrency', () => {
  it('should format positive values with dot as thousands separator', () => {
    expect(formatCurrency(1250000)).toBe('$1.250.000');
  });

  it('should format zero as "$0"', () => {
    expect(formatCurrency(0)).toBe('$0');
  });

  it('should format negative values with "-$" prefix', () => {
    expect(formatCurrency(-500000)).toBe('-$500.000');
  });

  it('should format small positive values without separator', () => {
    expect(formatCurrency(999)).toBe('$999');
  });

  it('should format values at the thousands boundary', () => {
    expect(formatCurrency(1000)).toBe('$1.000');
  });

  it('should format large values correctly', () => {
    expect(formatCurrency(999999999)).toBe('$999.999.999');
  });

  it('should format single digit values', () => {
    expect(formatCurrency(1)).toBe('$1');
  });

  it('should format negative single digit values', () => {
    expect(formatCurrency(-1)).toBe('-$1');
  });
});

describe('parseCurrency', () => {
  it('should parse formatted positive values', () => {
    expect(parseCurrency('$1.250.000')).toBe(1250000);
  });

  it('should parse "$0" as zero', () => {
    expect(parseCurrency('$0')).toBe(0);
  });

  it('should parse formatted negative values', () => {
    expect(parseCurrency('-$500.000')).toBe(-500000);
  });

  it('should parse values without thousands separator', () => {
    expect(parseCurrency('$999')).toBe(999);
  });

  it('should parse large formatted values', () => {
    expect(parseCurrency('$999.999.999')).toBe(999999999);
  });
});

describe('round-trip consistency', () => {
  it('should satisfy parseCurrency(formatCurrency(n)) === n for positive values', () => {
    const values = [0, 1, 999, 1000, 1250000, 999999999];
    for (const value of values) {
      expect(parseCurrency(formatCurrency(value))).toBe(value);
    }
  });

  it('should satisfy parseCurrency(formatCurrency(n)) === n for negative values', () => {
    const values = [-1, -999, -1000, -500000, -999999999];
    for (const value of values) {
      expect(parseCurrency(formatCurrency(value))).toBe(value);
    }
  });
});
