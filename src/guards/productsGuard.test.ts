import { describe, expect, it } from 'vitest';
import { isProduct, isProductArray } from './productsGuard';

const validProduct = {
  id: 1,
  title: 'Fjallraven Backpack',
  price: 109.95,
  description: 'Everyday pack',
  category: "men's clothing",
  image: 'https://fakestoreapi.com',
  rating: {
    rate: 3.9,
    count: 120,
  },
};

describe('isProduct', () => {
  it('returns true for a valid product', () => {
    expect(isProduct(validProduct)).toBe(true);
  });

  it.each([
    ['null', null],
    ['primitive', 'not-an-object'],
    ['non-number id', { ...validProduct, id: '1' }],
    ['non-string title', { ...validProduct, title: 123 }],
    ['non-number price', { ...validProduct, price: '109.95' }],
    ['non-string description', { ...validProduct, description: null }],
    ['non-string category', { ...validProduct, category: false }],
    ['non-string image', { ...validProduct, image: undefined }],
    ['null rating', { ...validProduct, rating: null }],
    ['primitive rating', { ...validProduct, rating: 'good' }],
    ['non-number rating.rate', { ...validProduct, rating: { rate: '3.9', count: 120 } }],
    ['non-number rating.count', { ...validProduct, rating: { rate: 3.9, count: '120' } }],
  ])('returns false when failing on: %s', (_case, invalidItem) => {
    expect(isProduct(invalidItem)).toBe(false);
  });
});

describe('isProductArray', () => {
  it('returns true for an empty array or an array of valid products', () => {
    expect(isProductArray([])).toBe(true);
    expect(isProductArray([validProduct])).toBe(true);
  });

  it.each([
    ['non-array input', { ...validProduct }],
    ['null input', null],
    ['array containing an invalid product', [validProduct, { ...validProduct, price: 'bad' }]],
  ])('returns false for: %s', (_case, invalidData) => {
    expect(isProductArray(invalidData)).toBe(false);
  });
});
