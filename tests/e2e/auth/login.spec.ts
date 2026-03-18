import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('login page loads correctly', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveTitle(/TradeAI/i);
    await expect(page.locator('input[type="email"], input[name="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"], input[name="password"]')).toBeVisible();
  });

  test('login with invalid credentials shows error', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"], input[name="email"]', 'invalid@test.com');
    await page.fill('input[type="password"], input[name="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');

    // Should show an error message
    await expect(page.locator('text=/invalid|error|incorrect|wrong/i')).toBeVisible({ timeout: 10000 });
  });

  test('registration page loads correctly', async ({ page }) => {
    await page.goto('/register');
    await expect(page).toHaveTitle(/TradeAI/i);
    await expect(page.locator('input[name="name"], input[placeholder*="name" i]')).toBeVisible();
    await expect(page.locator('input[type="email"], input[name="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"], input[name="password"]')).toBeVisible();
  });

  test('registration with missing fields shows validation', async ({ page }) => {
    await page.goto('/register');
    // Try to submit without filling fields
    await page.click('button[type="submit"]');

    // Should not navigate away — form should show validation
    await expect(page).toHaveURL(/register/);
  });
});
