import type { Locator, Page } from '@playwright/test';
import products from './products.json' with { type: 'json' };

export class ShopPage {
  readonly page: Page;
  readonly cartLink: Locator;
  readonly productsLink: Locator;
  readonly cartSummary: Locator;
  readonly themeToggleButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartLink = page.getByRole('link', { name: 'Cart', exact: true });
    this.productsLink = page.getByRole('link', { name: 'Products', exact: true });
    this.cartSummary = page.getByRole('region', { name: /cart summary/iu });
    this.themeToggleButton = page.getByRole('button', {
      name: /switch to (dark|light) mode/iu,
    });
  }

  async stubProducts() {
    await this.page.route('**/products', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(products),
      });
    });
  }

  async goto() {
    await this.page.goto('/');
  }

  async goToCart() {
    await this.cartLink.click();
  }

  async goToProducts() {
    await this.productsLink.click();
  }

  productCard(title: string): Locator {
    return this.page
      .getByRole('listitem')
      .filter({ has: this.page.getByRole('heading', { level: 3, name: title }) });
  }

  cartRow(title: string): Locator {
    return this.page.getByRole('listitem').filter({ hasText: title });
  }

  decrementButton(title: string): Locator {
    return this.page.getByRole('button', {
      name: new RegExp(`remove one ${title} from cart`, 'iu'),
    });
  }

  async addToCart(title: string) {
    await this.productCard(title)
      .getByRole('button', { name: /add to cart/iu })
      .click();
  }

  async increaseQuantity(title: string) {
    await this.page
      .getByRole('button', { name: new RegExp(`add one ${title} to cart`, 'iu') })
      .click();
  }

  async decreaseQuantity(title: string) {
    await this.decrementButton(title).click();
  }
}
