import { expect, type Locator, type Page } from '@playwright/test';

export class CatalogPage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly resetButton: Locator;
  readonly listItems: Locator;
  readonly prevLink: Locator;
  readonly nextLink: Locator;
  readonly detailHeading: Locator;
  readonly closeLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByLabel(/search characters/iu);
    this.searchButton = page.getByRole('button', { name: /^search$/iu });
    this.resetButton = page.getByRole('button', { name: /reset/iu });
    this.listItems = page.getByRole('list', { name: /characters/iu }).getByRole('listitem');
    this.prevLink = page.getByRole('link', { name: /prev/iu });
    this.nextLink = page.getByRole('link', { name: /next/iu });
    this.detailHeading = page.getByRole('heading', { level: 2 });
    this.closeLink = page.getByRole('link', { name: /close/iu });
  }

  async goto(path = '/') {
    await this.page.goto(path);
  }

  async search(name: string) {
    await this.searchInput.click();
    await this.searchInput.fill('');
    await this.searchInput.fill(name);
    await expect(this.searchInput).toHaveValue(name);
    await this.searchButton.click();
  }

  async nextPage() {
    await this.nextLink.click();
  }

  async prevPage() {
    await this.prevLink.click();
  }

  async openCharacter(index: number) {
    await this.listItems.nth(index).getByRole('link').click();
  }

  async close() {
    await this.closeLink.click();
  }
}
