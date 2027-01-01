import { describe, expect, it } from 'vitest';
import { formatPrice } from './formatPrice';

describe('formatPrice', () => {
  it.each([
    [0, '$0.00'],
    [19.99, '$19.99'],
    [100, '$100.00'],
    [1234.5, '$1,234.50'],
    [-5.5, '-$5.50'],
  ])('formats finite number %d as %s', (amount, expected) => {
    expect(formatPrice(amount)).toBe(expected);
  });

  it.each([NaN, Infinity, -Infinity])(
    'falls back to $0.00 for non-finite value %s',
    (invalidAmount) => {
      expect(formatPrice(invalidAmount)).toBe('$0.00');
    },
  );
});
