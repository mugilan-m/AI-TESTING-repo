import { test, expect } from '@playwright/test';

test.describe('Ford CL Accessories page', () => {
  test('should open the accessories website and load key page content', async ({ page }) => {
    const targetUrl = 'https://wwwqa.ford.com/cl/accessories';

    const responsePromise = page.waitForResponse(
      (response) =>
        response.url().includes('/cl/accessories') &&
        response.request().method() === 'GET',
      { timeout: 30000 }
    ).catch(() => null);

    await page.goto(targetUrl, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    await expect(page).toHaveURL(/ford\.com\/cl\/accessories/i, { timeout: 30000 });

    const response = await responsePromise;
    if (response) {
      expect(response.status(), 'Expected accessories page response to be successful').toBeLessThan(400);
    }

    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});

    await expect(page.locator('body')).toBeVisible();
    await expect(page.locator('body')).not.toBeEmpty();

    await expect.poll(async () => await page.title(), {
      timeout: 30000,
      message: 'Expected page title to be populated',
    }).not.toEqual('');

    const title = await page.title();
    expect(title.trim().length, 'Page title should not be empty').toBeGreaterThan(0);

    const html = page.locator('html');
    await expect(html).toHaveAttribute('lang', /.+/, { timeout: 10000 }).catch(() => {});

    const main = page.locator('main');
    const body = page.locator('body');
    const rootContent = (await main.count()) > 0 ? main : body;
    await expect(rootContent).toContainText(/\S+/, { timeout: 30000 });

    const visibleLinks = page.locator('a:visible');
    await expect(visibleLinks.first()).toBeVisible({ timeout: 30000 }).catch(() => {});
    expect(await visibleLinks.count(), 'Expected at least one visible link on the page').toBeGreaterThan(0);

    const pageText = (await body.textContent())?.replace(/\s+/g, ' ').trim() ?? '';
    expect(pageText.length, 'Expected page to contain readable text').toBeGreaterThan(20);

    const isAccessDenied = /access denied|forbidden|not found|error/i.test(pageText);
    expect(isAccessDenied, 'Page appears to show an error instead of expected content').toBeFalsy();
  });
});