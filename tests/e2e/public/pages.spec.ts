import { test, expect } from '@playwright/test';

test.describe('Public Pages', () => {
  test('homepage loads with title and hero section', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/TradeAI/i);
    // Should have some key content visible
    await expect(page.locator('text=/import|export|trade/i').first()).toBeVisible();
  });

  test('about page loads', async ({ page }) => {
    await page.goto('/about');
    await expect(page).toHaveTitle(/TradeAI/i);
    await expect(page.locator('text=/about|mission|team/i').first()).toBeVisible();
  });

  test('pricing page loads with plans', async ({ page }) => {
    await page.goto('/pricing');
    await expect(page).toHaveTitle(/TradeAI/i);
    // Should show pricing tier names in the pricing section (table headers or plan cards)
    await expect(page.locator('th, h2, h3').filter({ hasText: /^(Free|Starter|Pro|Enterprise)$/ }).first()).toBeVisible();
  });

  test('contact page loads', async ({ page }) => {
    await page.goto('/contact');
    await expect(page).toHaveTitle(/TradeAI/i);
  });

  test('FAQ page loads', async ({ page }) => {
    await page.goto('/faq');
    await expect(page).toHaveTitle(/TradeAI/i);
  });
});
