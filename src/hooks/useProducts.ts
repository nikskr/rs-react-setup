import { useEffect, useState } from 'react';
import type { Product } from '../types/types';
import { fetchProducts } from '../api/fetchProducts';

export type ProductsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; products: Product[] };

export function useProducts() {
  const [state, setState] = useState<ProductsState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    async function formProductsData() {
      try {
        const products = await fetchProducts(controller.signal);

        setState({ status: 'success', products });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        if (error instanceof TypeError) {
          setState({
            status: 'error',
            message: 'Connection lost. Please check your internet and try again.',
          });
        } else if (error instanceof Error) {
          setState({ status: 'error', message: error.message });
        } else {
          setState({ status: 'error', message: 'Undefined error. Please try again later.' });
        }
      }
    }

    formProductsData();

    return () => controller.abort();
  }, []);

  return state;
}
