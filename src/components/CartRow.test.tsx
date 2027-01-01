import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CartRow from './CartRow';
import { useCartStore } from '../store/store';
import { cable, handBuiltState, keyboard } from '../test/mocks';

describe('CartRow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useCartStore.setState(handBuiltState);
  });

  it('renders product title, formatted price, and quantity', () => {
    render(<CartRow id={keyboard.id} />);

    expect(screen.getByText(/Mechanical Keyboard - \$120\.00 x 2/)).toBeInTheDocument();
  });

  it('increments item quantity when "+" button is clicked', async () => {
    const user = userEvent.setup();
    render(<CartRow id={keyboard.id} />);

    await user.click(screen.getByRole('button', { name: `Add one ${keyboard.title} to cart` }));

    expect(screen.getByText(/Mechanical Keyboard - \$120\.00 x 3/)).toBeInTheDocument();
    expect(useCartStore.getState().items.find((i) => i.id === keyboard.id)?.quantity).toBe(3);
  });

  it('decrements item quantity when "-" button is clicked', async () => {
    const user = userEvent.setup();
    render(<CartRow id={cable.id} />);

    await user.click(screen.getByRole('button', { name: `Remove one ${cable.title} from cart` }));

    expect(screen.getByText(/USB-C Cable - \$15\.00 x 2/)).toBeInTheDocument();
    expect(useCartStore.getState().items.find((i) => i.id === cable.id)?.quantity).toBe(2);
  });

  it('removes the row when quantity reaches 0 via "-" button', async () => {
    const user = userEvent.setup();
    useCartStore.setState({
      products: [keyboard],
      items: [{ id: keyboard.id, quantity: 1 }],
    });

    render(<CartRow id={keyboard.id} />);

    await user.click(
      screen.getByRole('button', { name: `Remove one ${keyboard.title} from cart` }),
    );

    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    expect(useCartStore.getState().items).toEqual([]);
  });

  it('removes item from cart entirely when "Remove" button is clicked', async () => {
    const user = userEvent.setup();
    render(<CartRow id={keyboard.id} />);

    await user.click(
      screen.getByRole('button', { name: `Remove ${keyboard.title} from cart entirely` }),
    );

    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    expect(useCartStore.getState().items.find((i) => i.id === keyboard.id)).toBeUndefined();
  });

  it('renders nothing when product or cart item is missing from the store', () => {
    const { container } = render(<CartRow id={999} />);

    expect(container).toBeEmptyDOMElement();
  });
});
