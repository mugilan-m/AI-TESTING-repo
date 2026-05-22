import { test, expect } from '@playwright/test';

test.describe('Ford CL Accessories page', () => {
  const url = 'https://wwwqa2.ford.com/cl/accessories';

  test('should open the accessories website and render a usable page', async ({ page }) => {
    const response = await page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    expect(response, 'Navigation should return a response').not.toBeNull();
    expect(response!.ok(), 'Initial navigation response should be successful').toBeTruthy();

    await page.waitForLoadState('domcontentloaded');
    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});

    await expect(page, 'Page should have the expected URL').toHaveURL(/ford\.com\/cl\/accessories/i, {
      timeout: 30000,
    });

    await expect
      .poll(async () => await page.title(), {
        message: 'Page title should be populated',
        timeout: 30000,
      })
      .not.toEqual('');

    const title = await page.title();
    expect(title.trim().length, 'Document title should not be empty').toBeGreaterThan(0);

    const body = page.locator('body');
    await expect(body, 'Body should be visible').toBeVisible({ timeout: 30000 });

    await expect
      .poll(
        async () => {
          const text = await body.innerText().catch(() => '');
          return text.replace(/\s+/g, ' ').trim().length;
        },
        {
          message: 'Page should render visible text content',
          timeout: 30000,
        }
      )
      .toBeGreaterThan(0);

    const html = page.locator('html');
    await expect(html).toHaveAttribute('lang', /.+/);

    const heading = page.locator('h1, h2, [role="heading"]').first();
    const headingCount = await page.locator('h1, h2, [role="heading"]').count();
    expect(headingCount, 'Page should contain at least one heading').toBeGreaterThan(0);
    await expect(heading, 'A heading should be visible to indicate page content loaded').toBeVisible({
      timeout: 30000,
    });

    const links = page.locator('a[href]');
    const linkCount = await links.count();
    expect(linkCount, 'Page should contain at least one navigable link').toBeGreaterThan(0);

    const pageText = (await body.innerText().catch(() => '')).toLowerCase();
    expect(
      pageText.includes('accessories') ||
        title.toLowerCase().includes('accessories') ||
        (await page.url()).toLowerCase().includes('accessories'),
      'Page should appear related to accessories'
    ).toBeTruthy();

    const dialogs: string[] = [];
    page.on('dialog', async dialog => {
      dialogs.push(dialog.message());
      await dialog.dismiss().catch(() => {});
    });

    await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)).catch(() => {});
    await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});

    expect(dialogs.length, 'Page should not trigger unexpected dialogs during basic interaction').toBe(0);
  });
});