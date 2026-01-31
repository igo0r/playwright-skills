import { test, expect } from '@playwright/test';
import { WikipediaHomePage } from '../pages/WikipediaHomePage';
import { WikipediaArticlePage } from '../pages/WikipediaArticlePage';

test.describe('Wikipedia Search', () => {
  test('should search for JavaScript article and verify it exists', async ({ page }) => {
    const homePage = new WikipediaHomePage(page);
    const articlePage = new WikipediaArticlePage(page);

    // Navigate to Wikipedia home page
    await homePage.navigate();
    await expect(homePage.searchInput).toBeVisible();

    // Search for JavaScript article
    await homePage.search('JavaScript');

    // Verify article title is visible
    await expect(articlePage.articleTitle).toBeVisible();
    const title = await articlePage.getTitle();
    expect(title).toContain('JavaScript');

    // Verify article content exists
    await expect(articlePage.articleContent).toBeVisible();

    // Verify first paragraph exists and has text
    await expect(articlePage.firstParagraph).toBeVisible();
    const firstParagraph = await articlePage.getFirstParagraphText();
    expect(firstParagraph).toBeTruthy();
    expect(firstParagraph!.length).toBeGreaterThan(0);
  });
});
