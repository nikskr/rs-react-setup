import type { Product, Rating } from '../types/types';

function isRating(rating: unknown): rating is Rating {
  if (typeof rating !== 'object' || rating === null) {
    return false;
  }

  const candidate = rating as Rating;

  return typeof candidate.rate === 'number' && typeof candidate.count === 'number';
}

export function isProduct(item: unknown): item is Product {
  if (typeof item !== 'object' || item === null) {
    return false;
  }

  const candidate = item as Product;

  return (
    typeof candidate.id === 'number' &&
    typeof candidate.title === 'string' &&
    typeof candidate.price === 'number' &&
    typeof candidate.description === 'string' &&
    typeof candidate.category === 'string' &&
    typeof candidate.image === 'string' &&
    isRating(candidate.rating)
  );
}

export function isProductArray(data: unknown): data is Product[] {
  return Array.isArray(data) && data.every((item) => isProduct(item));
}
