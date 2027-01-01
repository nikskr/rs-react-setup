import { expect, test } from '@playwright/test';
import { ShopPage } from './fixtures/ShopPage';

test.describe('Cart navigation', () => {
  let shop: ShopPage;

  test.beforeEach(async ({ page }) => {
    shop = new ShopPage(page);
    await shop.stubProducts();
    await shop.goto();
  });

  test('keeps CartSummary unchanged across / -> /cart -> / -> /cart', async ({ page }) => {
    await shop.addToCart('Fjallraven Backpack');

    await shop.goToCart();
    await expect(page).toHaveURL(/#\/cart$/u);
    await expect(shop.cartSummary).toContainText('Items in cart: 1');

    await shop.goToProducts();
    await expect(shop.cartSummary).toContainText('Items in cart: 1');

    await shop.goToCart();
    await expect(page).toHaveURL(/#\/cart$/u);
    await expect(shop.cartSummary).toContainText('Items in cart: 1');
    await expect(shop.cartSummary).toContainText('$100.00');
  });
});
