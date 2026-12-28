import { expect, test } from '@playwright/test';
import { ShopPage } from './fixtures/ShopPage';

test.describe('Change quantity', () => {
  let shop: ShopPage;

  test.beforeEach(async ({ page }) => {
    shop = new ShopPage(page);
    await shop.stubProducts();
    await shop.goto();
  });

  test('increments and decrements quantity on /cart, leaving row with disabled decrement at 0', async () => {
    await shop.addToCart('Fjallraven Backpack');
    await shop.goToCart();

    const row = shop.cartRow('Fjallraven Backpack');

    await shop.increaseQuantity('Fjallraven Backpack');
    await expect(shop.cartSummary).toContainText('Items in cart: 2');
    await expect(row).toContainText('x 2');

    await shop.decreaseQuantity('Fjallraven Backpack');
    await expect(shop.cartSummary).toContainText('Items in cart: 1');
    await expect(row).toContainText('x 1');

    await shop.decreaseQuantity('Fjallraven Backpack');
    await expect(shop.cartSummary).not.toContainText('Items in cart:');
    await expect(row).toBeVisible();
    await expect(row).toContainText('x 0');
    await expect(shop.decrementButton('Fjallraven Backpack')).toBeDisabled();
  });
});
