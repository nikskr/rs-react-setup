import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  it('renders the app wrapper and resolves an empty product list', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve([]),
      }),
    );

    render(<App />);

    expect(await screen.findByRole('heading', { name: /products/iu })).toBeInTheDocument();

    expect(await screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });
});
