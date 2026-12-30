import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Pagination from './Pagination';
import { renderWithRouter } from '../../test/renderWithRouter';

describe('Pagination', () => {
  describe('empty state', () => {
    it('returns null when pages is 0', async () => {
      const { container } = await renderWithRouter(<Pagination page={1} pages={0} />);

      expect(container).toBeEmptyDOMElement();
    });
  });

  describe('boundary states', () => {
    it('disables Prev on page 1', async () => {
      await renderWithRouter(<Pagination page={1} pages={5} />);

      expect(screen.getByRole('link', { name: /prev/iu })).toHaveAttribute('aria-disabled', 'true');
      expect(screen.getByRole('link', { name: /next/iu })).not.toHaveAttribute('aria-disabled');
    });

    it('disables Next on the last page', async () => {
      await renderWithRouter(<Pagination page={5} pages={5} />);

      expect(screen.getByRole('link', { name: /prev/iu })).not.toHaveAttribute('aria-disabled');
      expect(screen.getByRole('link', { name: /next/iu })).toHaveAttribute('aria-disabled', 'true');
    });
  });

  describe('navigation', () => {
    it('navigates to the next page while preserving the search query', async () => {
      const user = userEvent.setup();
      const { router } = await renderWithRouter(<Pagination page={2} pages={5} />, {
        initialEntries: ['/?page=2&search=rick'],
      });

      await user.click(screen.getByRole('link', { name: /next/iu }));

      expect(router.state.location.search).toEqual({
        page: 3,
        search: 'rick',
      });
    });
  });
});
