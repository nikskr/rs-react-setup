import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product } from '../types/types';

interface CartState {
  items: Record<number, CartItem>;
  addItem: (item: Product) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, delta: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: {},
      addItem: (item) => {
        set((state) => {
          const existingItem = state.items[item.id];

          if (existingItem)
            return {
              items: {
                ...state.items,
                [item.id]: { ...existingItem, quantity: existingItem.quantity + 1 },
              },
            };

          const newItem: CartItem = {
            id: item.id,
            title: item.title,
            price: item.price,
            addedToCartAt: Date.now(),
            quantity: 1,
          };

          return {
            items: {
              ...state.items,
              [item.id]: newItem,
            },
          };
        });
      },
      removeItem: (id) => {
        set((state) => {
          const { [id]: _, ...rest } = state.items;
          return { items: rest };
        });
      },

      updateQuantity: (id, delta) =>
        set((state) => {
          const existingItem = state.items[id];
          if (!existingItem) return state;

          const resultCount = existingItem.quantity + delta;

          const newQuantity = Math.max(resultCount, 0);

          return { items: { ...state.items, [id]: { ...existingItem, quantity: newQuantity } } };
        }),
      clearCart: () => {
        set({ items: {} });
      },
    }),
    {
      name: 'products-cart',
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export const selectCartItemsCount = (state: CartState) =>
  Object.values(state.items).reduce((sum, i) => sum + i.quantity, 0);
export const selectCartTotalPrice = (state: CartState) =>
  Object.values(state.items).reduce((total, i) => total + i.price * i.quantity, 0);
export const selectCartItemQuantity = (id: number) => (state: CartState) =>
  state.items[id]?.quantity ?? 0;
export const selectSortedIds = (state: CartState) =>
  Object.values(state.items)
    .sort((a, b) => a.addedToCartAt - b.addedToCartAt)
    .map((item) => item.id);
