import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Search from './Search';
import { renderWithRouter } from '../../test/renderWithRouter';

describe('Search', () => {
  it('populates the input from the current URL search param', async () => {
    await renderWithRouter(<Search />, {
      initialEntries: ['/?search=rick&page=2'],
    });

    expect(screen.getByLabelText(/search characters/iu)).toHaveValue('rick');
  });

  it('navigates to / with trimmed query and page 1 on submit', async () => {
    const user = userEvent.setup();
    const { router } = await renderWithRouter(<Search />, {
      initialEntries: ['/?page=3'],
    });

    const input = screen.getByLabelText(/search characters/iu);
    await user.type(input, '  morty  ');
    await user.click(screen.getByRole('button', { name: /^search$/iu }));

    expect(router.state.location.pathname).toBe('/');
    expect(router.state.location.search).toEqual({
      search: 'morty',
      page: 1,
    });
  });

  it('sets search to undefined when submitting a blank query', async () => {
    const user = userEvent.setup();
    const { router } = await renderWithRouter(<Search />, {
      initialEntries: ['/?search=rick&page=2'],
    });

    const input = screen.getByLabelText(/search characters/iu);
    await user.clear(input);
    await user.type(input, '   ');
    await user.click(screen.getByRole('button', { name: /^search$/iu }));

    expect(router.state.location.pathname).toBe('/');
    expect(router.state.location.search).toEqual({
      search: undefined,
      page: 1,
    });
  });

  it('clears the search param and resets page to 1 when clicking Reset', async () => {
    const user = userEvent.setup();
    const { router } = await renderWithRouter(<Search />, {
      initialEntries: ['/?search=summer&page=4'],
    });

    await user.click(screen.getByRole('button', { name: /reset/iu }));

    expect(router.state.location.pathname).toBe('/');
    expect(router.state.location.search).toEqual({
      search: undefined,
      page: 1,
    });
    expect(screen.getByLabelText(/search characters/iu)).toHaveValue('');
  });
});
