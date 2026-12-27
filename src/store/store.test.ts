import { describe, expect, it, vi } from 'vitest';
import {
  useCartStore,
  selectCartItemsCount,
  selectCartTotalPrice,
  selectCartItemQuantity,
  selectSortedIds,
} from './store';
import type { Product } from '../types/types';

const keyboard: Product = {
  id: 1,
  title: 'Mechanical Keyboard',
  price: 120,
  description: 'Tactile mechanical keyboard with RGB backlight',
  category: 'electronics',
  image: 'https://example.com',
  rating: { rate: 4.8, count: 210 },
};

const cable: Product = {
  id: 2,
  title: 'USB-C Cable',
  price: 15,
  description: 'Braided 2m fast-charging cable',
  category: 'electronics',
  image: 'https://example.com',
  rating: { rate: 4.5, count: 95 },
};

describe('useCartStore', () => {
  describe('cart actions', () => {
    it('adds a new item and increments quantity on repeat add without resetting addedToCartAt', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-01-01T10:00:00Z'));

      const { addItem } = useCartStore.getState();
      addItem(keyboard);

      expect(useCartStore.getState().items[1]).toEqual({
        id: 1,
        title: 'Mechanical Keyboard',
        price: 120,
        addedToCartAt: new Date('2026-01-01T10:00:00Z').getTime(),
        quantity: 1,
      });

      vi.setSystemTime(new Date('2026-01-01T10:05:00Z'));
      addItem(keyboard);

      expect(useCartStore.getState().items[1]).toEqual({
        id: 1,
        title: 'Mechanical Keyboard',
        price: 120,
        addedToCartAt: new Date('2026-01-01T10:00:00Z').getTime(),
        quantity: 2,
      });

      vi.useRealTimers();
    });

    it('removes an item by id', () => {
      const { addItem, removeItem } = useCartStore.getState();

      addItem(keyboard);
      addItem(cable);
      removeItem(1);

      expect(useCartStore.getState().items[1]).toBeUndefined();
      expect(useCartStore.getState().items[2]?.quantity).toBe(1);
    });

    it('clears all items from the cart', () => {
      const { addItem, clearCart } = useCartStore.getState();

      addItem(keyboard);
      addItem(cable);
      clearCart();

      expect(useCartStore.getState().items).toEqual({});
    });
  });

  describe('quantity regressions', () => {
    it('clamps a negative delta to 0 while keeping the item entry', () => {
      const { addItem, updateQuantity } = useCartStore.getState();

      addItem(keyboard);
      updateQuantity(1, -5);

      expect(useCartStore.getState().items[1]?.quantity).toBe(0);
    });

    it('is a no-op when updating a missing id', () => {
      const { addItem, updateQuantity } = useCartStore.getState();

      addItem(keyboard);
      const stateBefore = useCartStore.getState();

      updateQuantity(999, 3);

      expect(useCartStore.getState()).toBe(stateBefore);
    });
  });

  describe('selectors', () => {
    const handBuiltState = {
      ...useCartStore.getInitialState(),
      items: {
        2: {
          id: 2,
          title: 'USB-C Cable',
          price: 15,
          addedToCartAt: 1000,
          quantity: 3,
        },
        1: {
          id: 1,
          title: 'Mechanical Keyboard',
          price: 120,
          addedToCartAt: 2000,
          quantity: 2,
        },
      },
    };

    it('computes total item count and total price', () => {
      expect(selectCartItemsCount(handBuiltState)).toBe(5);
      expect(selectCartTotalPrice(handBuiltState)).toBe(285);
    });

    it('returns quantity for an existing id and 0 for a missing id', () => {
      expect(selectCartItemQuantity(1)(handBuiltState)).toBe(2);
      expect(selectCartItemQuantity(999)(handBuiltState)).toBe(0);
    });

    it('returns item ids sorted ascending by addedToCartAt', () => {
      expect(selectSortedIds(handBuiltState)).toEqual([2, 1]);
    });
  });
});
