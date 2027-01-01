import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Cart from './Cart';
import { useCartStore } from '../store/store';
import { mockItems } from '../test/mocks';

vi.mock('./CartRow', () => ({
  default: ({ id }: { id: number }) => <li data-testid={`cart-row-${id}`}>Item {id}</li>,
}));

describe('Cart', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useCartStore.setState({ items: [] });
  });

  it('renders empty state message when cart has no items', () => {
    render(<Cart />);

    expect(screen.getByText('Cart is empty')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('renders a CartRow for each item in the store', () => {
    useCartStore.setState({ items: mockItems });

    render(<Cart />);

    expect(screen.queryByText('Cart is empty')).not.toBeInTheDocument();
    expect(screen.getByRole('list')).toHaveClass('cart-list');

    for (const item of mockItems) {
      expect(screen.getByTestId(`cart-row-${item.id}`)).toBeInTheDocument();
    }
  });
});
