import { expect, test } from '@playwright/test';
import { ShopPage } from './fixtures/ShopPage';

test.use({ colorScheme: 'light' });

test.describe('Theme toggle', () => {
  let shop: ShopPage;

  test.beforeEach(async ({ page }) => {
    shop = new ShopPage(page);
    await shop.stubProducts();
    await shop.goto();
  });

  test('flips theme on click and returns to system preference on reload', async ({ page }) => {
    const root = page.locator('html');

    await expect(root).toHaveAttribute('data-theme', 'light');

    await shop.themeToggleButton.click();
    await expect(root).toHaveAttribute('data-theme', 'dark');

    await page.reload();
    await expect(root).toHaveAttribute('data-theme', 'light');
  });
});
