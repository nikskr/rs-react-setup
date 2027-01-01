import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useCartStore } from '../store/store';
import type { Product } from '../types/types';
import CartSummary from './CartSummary';
import { mockProducts, validProduct } from '../test/mocks';

const mockProduct: Product = validProduct;

describe('CartSummary', () => {
  it('displays $0.00 when the cart is empty', () => {
    render(<CartSummary />);

    expect(screen.getByText('Total: $0.00')).toBeInTheDocument();
  });

  it('displays the total price and resets to $0.00 when "Clear cart" is clicked', async () => {
    useCartStore.setState({ products: mockProducts });
    const user = userEvent.setup();

    useCartStore.getState().addItem(mockProduct.id);
    useCartStore.getState().addItem(mockProduct.id);

    render(<CartSummary />);

    expect(screen.getByText('Total: $219.90')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear cart/iu }));

    expect(screen.getByText('Total: $0.00')).toBeInTheDocument();
    expect(useCartStore.getState().items).toEqual([]);
  });
});
