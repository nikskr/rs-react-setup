import { test, expect } from '@playwright/test';
import { CatalogPage } from './pages/CatalogPage';

test.describe('Not found page', () => {
  test('shows the 404 heading on /abc and navigates home to /?page=1', async ({ page }) => {
    const catalog = new CatalogPage(page);
    await page.goto('/abc');

    await expect(page.getByRole('heading', { name: /404|not found/iu })).toBeVisible();

    await page.getByRole('link', { name: /return to home/iu }).click();

    await expect(page).toHaveURL(
      (url) => url.pathname === '/' && url.searchParams.get('page') === '1',
    );
    await expect(catalog.listItems.first()).toBeVisible();
  });
});
