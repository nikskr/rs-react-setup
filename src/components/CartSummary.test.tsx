import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useCartStore } from '../store/store';
import type { Product } from '../types/types';
import CartSummary from './CartSummary';

const mockProduct: Product = {
  id: 1,
  title: 'Fjallraven Backpack',
  price: 50,
  description: 'Everyday pack',
  category: "men's clothing",
  image: 'https://fakestoreapi.com',
  rating: { rate: 3.9, count: 120 },
};

describe('CartSummary', () => {
  it('displays $0.00 when the cart is empty', () => {
    render(<CartSummary />);

    expect(screen.getByText('Total: $0.00')).toBeInTheDocument();
  });

  it('displays the total price and resets to $0.00 when "Clear cart" is clicked', async () => {
    const user = userEvent.setup();

    useCartStore.getState().addItem(mockProduct);
    useCartStore.getState().addItem(mockProduct);

    render(<CartSummary />);

    expect(screen.getByText('Total: $100.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear cart/iu }));

    expect(screen.getByText('Total: $0.00')).toBeInTheDocument();
    expect(useCartStore.getState().items).toEqual({});
  });
});
