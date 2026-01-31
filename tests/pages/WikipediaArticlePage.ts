import { Page, Locator } from '@playwright/test';

export class WikipediaArticlePage {
  readonly page: Page;
  readonly articleTitle: Locator;
  readonly articleContent: Locator;
  readonly firstParagraph: Locator;
  readonly infobox: Locator;

  constructor(page: Page) {
    this.page = page;
    // Use semantic role-based selectors (best practice)
    this.articleTitle = page.getByRole('heading', { level: 1 });
    // Use region role for main content
    this.articleContent = page.locator('#mw-content-text');
    // Simplified selector: context + filter for visible paragraphs
    this.firstParagraph = this.articleContent
      .locator('p:not(.mw-empty-elt)')
      .first();
    this.infobox = page.locator('.infobox');
  }

  async getTitle() {
    return await this.articleTitle.textContent();
  }

  async hasContent() {
    const contentVisible = await this.articleContent.isVisible();
    if (!contentVisible) return false;

    // Check if first paragraph is visible with a more lenient check
    const firstParagraphVisible = await this.firstParagraph.isVisible().catch(() => false);
    return contentVisible && firstParagraphVisible;
  }

  async getFirstParagraphText() {
    return await this.firstParagraph.textContent();
  }
}
