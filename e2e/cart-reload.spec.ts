import { expect, test } from '@playwright/test';
import { ShopPage } from './fixtures/ShopPage';

test.describe('Cart reload', () => {
  let shop: ShopPage;

  test.beforeEach(async ({ page }) => {
    shop = new ShopPage(page);
    await shop.stubProducts();
    await shop.goto();
  });

  test('preserves URL, CartSummary, and cart list after page reload', async ({ page }) => {
    await shop.addToCart('Fjallraven Backpack');
    await shop.goToCart();
    await expect(page).toHaveURL(/#\/cart$/u);

    await page.reload();

    await expect(page).toHaveURL(/#\/cart$/u);
    await expect(shop.cartSummary).toContainText('Items in cart: 1');
    await expect(shop.cartSummary).toContainText('$100.00');
    await expect(shop.cartRow('Fjallraven Backpack')).toBeVisible();
  });
});
