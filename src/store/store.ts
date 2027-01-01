import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product } from '../types/types';

export interface CartState {
  products: Product[];
  items: CartItem[];
  setProducts: (products: Product[]) => void;
  addItem: (id: number) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, delta: number) => void;
  clearCart: () => void;
}

interface PersistedCartState {
  items: CartItem[];
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      products: [],
      items: [],

      setProducts: (products: Product[]) => set({ products }),

      addItem: (id: number) => {
        set((state: CartState) => {
          const existingItem = state.items.find((item) => item.id === id);

          if (existingItem) {
            return {
              items: state.items.map((item) => {
                return item.id === id ? { ...item, quantity: item.quantity + 1 } : item;
              }),
            };
          }

          const newItem: CartItem = {
            id: id,
            quantity: 1,
          };

          return {
            items: [...state.items, newItem],
          };
        });
      },
      removeItem: (id: number) => {
        set((state: CartState) => {
          return { items: state.items.filter((item) => item.id !== id) };
        });
      },

      updateQuantity: (id: number, delta: number) =>
        set((state: CartState) => {
          const existingItem = state.items.find((item) => item.id === id);
          if (!existingItem) return state;

          const resultCount = existingItem.quantity + delta;

          return resultCount > 0
            ? {
                items: state.items.map((item) =>
                  item.id === id ? { ...item, quantity: resultCount } : item,
                ),
              }
            : { items: state.items.filter((item) => item.id !== id) };
        }),
      clearCart: () => {
        set({ items: [] });
      },
    }),
    {
      name: 'mini-shop-cart',
      partialize: (state: CartState): PersistedCartState => ({ items: state.items }),
    },
  ),
);

export const selectCartItemsCount = (state: CartState) =>
  state.items.reduce((sum, i) => sum + i.quantity, 0);
export const selectCartTotalPrice = (state: CartState) => {
  return state.items.reduce((total, item) => {
    const product = state.products.find(({ id }) => id === item.id);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);
};
export const selectCartItemQuantity = (id: number) => (state: CartState) =>
  state.items.find((item) => item.id === id)?.quantity ?? 0;
