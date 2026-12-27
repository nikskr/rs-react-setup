import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { Product } from '../types/types';
import ProductCard from './ProductCard';

const mockProduct: Product = {
  id: 1,
  title: 'Fjallraven Backpack',
  price: 109.95,
  description: 'Everyday pack',
  category: "men's clothing",
  image: 'https://fakestoreapi.com',
  rating: {
    rate: 3.9,
    count: 120,
  },
};

describe('ProductCard', () => {
  it('renders product details and starts with 0 items in cart', () => {
    render(<ProductCard product={mockProduct} />);

    expect(screen.getByRole('heading', { name: 'Fjallraven Backpack' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Fjallraven Backpack' })).toHaveAttribute(
      'src',
      mockProduct.image,
    );
    expect(screen.getByText("men's clothing")).toBeInTheDocument();
    expect(screen.getByText('Everyday pack')).toBeInTheDocument();
    expect(screen.getByText('3.9 based on 120 voices')).toBeInTheDocument();
    expect(screen.getByText('$109.95')).toBeInTheDocument();
    expect(screen.getByText('In cart: 0')).toBeInTheDocument();
  });

  it('increments the displayed cart quantity when "Add to cart" is clicked', async () => {
    const user = userEvent.setup();

    render(<ProductCard product={mockProduct} />);

    const addButton = screen.getByRole('button', { name: /add to cart/iu });
    await user.click(addButton);

    expect(screen.getByText('In cart: 1')).toBeInTheDocument();

    await user.click(addButton);

    expect(screen.getByText('In cart: 2')).toBeInTheDocument();
  });
});
