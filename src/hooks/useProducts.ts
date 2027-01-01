import { useEffect, useState } from 'react';
import { fetchProducts } from '../api/fetchProducts';
import { useCartStore, type CartState } from '../store/store';

export type ProductsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success' };

export function useProducts() {
  const products = useCartStore((cartState: CartState) => cartState.products);
  const [state, setState] = useState<ProductsState>(() =>
    (products?.length ?? 0) > 0 ? { status: 'success' } : { status: 'loading' },
  );
  const setProducts = useCartStore((cartState: CartState) => cartState.setProducts);

  useEffect(() => {
    if ((products?.length ?? 0) > 0) return;
    const controller = new AbortController();

    async function formProductsData() {
      try {
        const fetchedProducts = await fetchProducts(controller.signal);

        setProducts(fetchedProducts);
        setState({ status: 'success' });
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
  }, [setProducts, products?.length]);

  return state;
}
