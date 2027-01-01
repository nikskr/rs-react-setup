import { describe, expect, it } from 'vitest';
import {
  useCartStore,
  selectCartItemsCount,
  selectCartTotalPrice,
  selectCartItemQuantity,
} from './store';
import { cable, handBuiltState, keyboard } from '../test/mocks';

describe('useCartStore', () => {
  describe('cart actions', () => {
    it('adds a new item and increments quantity on repeat add', () => {
      const { addItem } = useCartStore.getState();
      addItem(keyboard.id);

      expect(useCartStore.getState().items[0]).toEqual({
        id: 1,
        quantity: 1,
      });

      addItem(keyboard.id);

      expect(useCartStore.getState().items[0]).toEqual({
        id: 1,
        quantity: 2,
      });
    });

    it('removes an item by id', () => {
      const { addItem, removeItem } = useCartStore.getState();

      addItem(keyboard.id);
      addItem(cable.id);
      removeItem(1);

      expect(useCartStore.getState().items[1]).toBeUndefined();
      expect(useCartStore.getState().items[0]?.quantity).toBe(1);
    });

    it('clears all items from the cart', () => {
      const { addItem, clearCart } = useCartStore.getState();

      addItem(keyboard.id);
      addItem(cable.id);
      clearCart();

      expect(useCartStore.getState().items).toEqual([]);
    });
  });

  describe('quantity regressions', () => {
    it('quantity below 0 leads to item deletion', () => {
      const { addItem, updateQuantity } = useCartStore.getState();

      addItem(keyboard.id);
      updateQuantity(1, -5);

      expect(useCartStore.getState().items[0]).toBeUndefined();
      expect(useCartStore.getState().items.length).toBe(0);
    });

    it('is a no-op when updating a missing id', () => {
      const { addItem, updateQuantity } = useCartStore.getState();

      addItem(keyboard.id);
      const stateBefore = useCartStore.getState();

      updateQuantity(999, 3);

      expect(useCartStore.getState()).toBe(stateBefore);
    });
  });

  describe('selectors', () => {
    it('computes total item count and total price', () => {
      expect(selectCartItemsCount(handBuiltState)).toBe(5);
      expect(selectCartTotalPrice(handBuiltState)).toBe(285);
    });

    it('returns quantity for an existing id and 0 for a missing id', () => {
      expect(selectCartItemQuantity(1)(handBuiltState)).toBe(2);
      expect(selectCartItemQuantity(999)(handBuiltState)).toBe(0);
    });
  });
});
