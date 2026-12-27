import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchProducts } from '../api/fetchProducts';
import type { Product } from '../types/types';
import { useProducts } from './useProducts';
import { StrictMode } from 'react';

vi.mock('../api/fetchProducts', () => ({
  fetchProducts: vi.fn(),
}));

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Fjallraven Backpack',
    price: 109.95,
    description: 'Everyday pack',
    category: "men's clothing",
    image: 'https://fakestoreapi.com',
    rating: { rate: 3.9, count: 120 },
  },
];

describe('useProducts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('starts in loading state and transitions to success with products', async () => {
    vi.mocked(fetchProducts).mockResolvedValueOnce(mockProducts);

    const { result } = renderHook(() => useProducts());

    expect(result.current).toEqual({ status: 'loading' });

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'success',
        products: mockProducts,
      });
    });
  });

  it('sets connection error message when fetchProducts throws a TypeError', async () => {
    vi.mocked(fetchProducts).mockRejectedValueOnce(new TypeError('Failed to fetch'));

    const { result } = renderHook(() => useProducts());

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'error',
        message: 'Connection lost. Please check your internet and try again.',
      });
    });
  });

  it('sets error.message when fetchProducts throws a generic Error', async () => {
    vi.mocked(fetchProducts).mockRejectedValueOnce(new Error('HTTP 500'));

    const { result } = renderHook(() => useProducts());

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'error',
        message: 'HTTP 500',
      });
    });
  });

  it('sets fallback message when fetchProducts rejects with a non-Error value', async () => {
    vi.mocked(fetchProducts).mockRejectedValueOnce('raw string failure');

    const { result } = renderHook(() => useProducts());

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'error',
        message: 'Undefined error. Please try again later.',
      });
    });
  });

  it('ignores AbortError from the first StrictMode effect after the second fetch succeeds', async () => {
    vi.mocked(fetchProducts)
      .mockImplementationOnce(
        (signal) =>
          new Promise((_, reject) => {
            signal?.addEventListener('abort', () => {
              reject(new DOMException('Aborted', 'AbortError'));
            });
          }),
      )
      .mockResolvedValueOnce(mockProducts);

    const { result } = renderHook(() => useProducts(), {
      wrapper: StrictMode,
    });

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'success',
        products: mockProducts,
      });
    });
  });
});
