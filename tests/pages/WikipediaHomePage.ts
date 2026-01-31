import { Page, Locator } from '@playwright/test';

export class WikipediaHomePage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly languageLinks: Locator;

  constructor(page: Page) {
    this.page = page;
    // Use semantic selectors (Playwright best practice)
    // Search input is a searchbox role on Wikipedia home
    this.searchInput = page.getByRole('searchbox');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.languageLinks = page.locator('.central-featured-lang');
  }

  async navigate() {
    await this.page.goto('/');
  }

  async search(query: string) {
    await this.searchInput.fill(query);
    await this.searchButton.click();
  }

  async isLoaded() {
    return await this.searchInput.isVisible();
  }
}
