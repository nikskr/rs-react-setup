import { useCartStore } from '../store/store';
import type { CartItem, Product } from '../types/types';

export const createMatchMediaMock = (matches: boolean): MediaQueryList => ({
  matches,
  media: '(prefers-color-scheme: dark)',
  onchange: null,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
  addListener: vi.fn(),
  removeListener: vi.fn(),
});

export const validProduct: Product = {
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

export const mockProducts: Product[] = [validProduct];

export const keyboard: Product = {
  id: 1,
  title: 'Mechanical Keyboard',
  price: 120,
  description: 'Tactile mechanical keyboard with RGB backlight',
  category: 'electronics',
  image: 'https://example.com',
  rating: { rate: 4.8, count: 210 },
};

export const cable: Product = {
  id: 2,
  title: 'USB-C Cable',
  price: 15,
  description: 'Braided 2m fast-charging cable',
  category: 'electronics',
  image: 'https://example.com',
  rating: { rate: 4.5, count: 95 },
};

export const mockItems: CartItem[] = [
  {
    id: 1,
    quantity: 2,
  },
  {
    id: 2,
    quantity: 3,
  },
];

export const handBuiltState = {
  ...useCartStore.getInitialState(),
  products: [keyboard, cable],
  items: mockItems,
};
