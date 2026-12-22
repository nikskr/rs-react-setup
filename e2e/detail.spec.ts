import { test, expect } from '@playwright/test';
import { CatalogPage } from './pages/CatalogPage';

test.describe('Character detail', () => {
  test('opens a character detail view and closes back to the list keeping the page', async ({
    page,
  }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto('/?page=2');

    const firstCard = catalog.listItems.first();
    await expect(firstCard).toBeVisible();
    const characterName = (await firstCard.getByRole('link').innerText()).trim();

    await catalog.openCharacter(0);

    await expect(page).toHaveURL(
      (url) => /^\/\d+$/u.test(url.pathname) && url.searchParams.get('page') === '2',
    );
    await expect(catalog.detailHeading).toHaveText(characterName);

    await catalog.close();

    await expect(page).toHaveURL(
      (url) => url.pathname === '/' && url.searchParams.get('page') === '2',
    );
    await expect(catalog.detailHeading).toBeHidden();
    await expect(catalog.listItems.first()).toBeVisible();
  });
});
