import { isProductArray } from '../guards/productsGuard';

const PRODUCTS_API_URL = 'https://fakestoreapi.com/products';

export async function fetchProducts(signal: AbortSignal) {
  const response = await fetch(PRODUCTS_API_URL, { signal });

  if (!response.ok) {
    throw new Error('Failed to load products');
  }

  const result = await response.json();

  if (isProductArray(result)) {
    return result;
  }

  throw new Error('Invalid products format loaded');
}
