import { test, expect } from '@playwright/test';
import { CatalogPage } from './pages/CatalogPage';

test.describe('Default URL and pagination', () => {
  test('normalizes / and invalid page params to ?page=1', async ({ page }) => {
    const catalog = new CatalogPage(page);

    await catalog.goto('/');
    await expect(page).toHaveURL((url) => url.searchParams.get('page') === '1');

    await catalog.goto('/?page=abc');
    await expect(page).toHaveURL((url) => url.searchParams.get('page') === '1');
  });

  test('navigates to page 2, updates the list, and returns to page 1 with Prev', async ({
    page,
  }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto('/');

    const firstCardPage1 = catalog.listItems.first();
    await expect(firstCardPage1).toBeVisible();
    const firstNamePage1 = await firstCardPage1.innerText();

    await catalog.nextPage();

    await expect(page).toHaveURL((url) => url.searchParams.get('page') === '2');
    await expect(catalog.listItems.first()).not.toHaveText(firstNamePage1);

    await catalog.prevPage();

    await expect(page).toHaveURL((url) => url.searchParams.get('page') === '1');
    await expect(catalog.listItems.first()).toHaveText(firstNamePage1);
  });
});
