import { expect, test } from '@playwright/test';
import { ShopPage } from './fixtures/ShopPage';

test.describe('Add to cart', () => {
  let shop: ShopPage;

  test.beforeEach(async ({ page }) => {
    shop = new ShopPage(page);
    await shop.stubProducts();
    await shop.goto();
  });

  test('updates CartSummary on / when adding a product', async () => {
    await expect(shop.cartSummary).not.toContainText('Items in cart:');
    await expect(shop.cartSummary).toContainText('$0.00');

    await shop.addToCart('Fjallraven Backpack');

    await expect(shop.cartSummary).toContainText('Items in cart: 1');
    await expect(shop.cartSummary).toContainText('$100.00');
  });
});
