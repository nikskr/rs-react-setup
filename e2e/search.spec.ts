import { test, expect } from '@playwright/test';
import { CatalogPage } from './pages/CatalogPage';

test.describe('Search', () => {
  test('filters the list so every result matches the query and sets page=1', async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto('/?page=2');
    await expect(catalog.listItems.first()).toBeVisible();

    await catalog.search('Rick');

    await expect(page).toHaveURL(
      (url) => url.searchParams.get('search') === 'Rick' && url.searchParams.get('page') === '1',
    );
    await expect(catalog.listItems.first()).toContainText(/rick/iu);

    const count = await catalog.listItems.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i += 1) {
      await expect(catalog.listItems.nth(i)).toContainText(/rick/iu);
    }
  });
});
