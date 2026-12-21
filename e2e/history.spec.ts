import { test, expect } from '@playwright/test';
import { CatalogPage } from './pages/CatalogPage';

test.describe('Browser history', () => {
  test('syncs URL, search input, and list across Back and Forward after two searches', async ({
    page,
  }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto('/');
    await expect(page).toHaveURL((url) => url.searchParams.get('page') === '1');
    await expect(catalog.listItems.first()).toBeVisible();

    await catalog.search('Rick');
    await expect(page).toHaveURL((url) => url.searchParams.get('search') === 'Rick');
    await expect(catalog.searchInput).toHaveValue('Rick');
    await expect(catalog.listItems.first()).toContainText(/rick/iu);

    await catalog.search('Morty');
    await expect(page).toHaveURL((url) => url.searchParams.get('search') === 'Morty');
    await expect(catalog.listItems.first()).toContainText(/morty/iu);

    await page.goBack();

    await expect(page).toHaveURL((url) => url.searchParams.get('search') === 'Rick');
    await expect(catalog.searchInput).toHaveValue('Rick');
    await expect(catalog.listItems.first()).toContainText(/rick/iu);

    await page.goForward();

    await expect(page).toHaveURL((url) => url.searchParams.get('search') === 'Morty');
    await expect(catalog.searchInput).toHaveValue('Morty');
    await expect(catalog.listItems.first()).toContainText(/morty/iu);
  });
});
