import { test, expect } from '@playwright/test';

test.describe('Authentication & Role Access Flow', () => {
  test('rejects invalid credentials with an error banner', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('text=Sign in to your account')).toBeVisible();

    await page.fill('[data-testid="username-input"]', 'nonexistent_user');
    await page.fill('[data-testid="password-input"]', 'WrongPassword123');
    await page.click('[data-testid="login-submit-button"]');

    const errorAlert = page.locator('[data-testid="login-error-message"]');
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert).toContainText('Invalid');
  });

  test('successfully authenticates demo_admin and displays admin privileges', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[data-testid="username-input"]', 'demo_admin');
    await page.fill('[data-testid="password-input"]', 'Admin@12345');
    await page.click('[data-testid="login-submit-button"]');

    // Should redirect to /warehouse
    await expect(page).toHaveURL(/.*\/warehouse/);
    await expect(page.locator('[data-testid="sidebar-username"]')).toContainText('demo_admin');
    await expect(page.locator('[data-testid="sidebar-role-badge"]')).toContainText('Admin');

    // Admin should see User Management in sidebar
    await expect(page.locator('[data-testid="nav-users"]')).toBeVisible();

    // Logout
    await page.click('[data-testid="logout-button"]');
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('successfully authenticates demo_technician and displays technician role', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[data-testid="username-input"]', 'demo_technician');
    await page.fill('[data-testid="password-input"]', 'Tech@12345');
    await page.click('[data-testid="login-submit-button"]');

    await expect(page).toHaveURL(/.*\/warehouse/);
    await expect(page.locator('[data-testid="sidebar-username"]')).toContainText('demo_technician');
    await expect(page.locator('[data-testid="sidebar-role-badge"]')).toContainText('Technician');

    // Technician does not see user management
    await expect(page.locator('[data-testid="nav-users"]')).not.toBeVisible();
  });

  test('successfully authenticates demo_auditor and redirects to auditor dashboard', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[data-testid="username-input"]', 'demo_auditor');
    await page.fill('[data-testid="password-input"]', 'Auditor@12345');
    await page.click('[data-testid="login-submit-button"]');

    // Auditor defaults to /auditor
    await expect(page).toHaveURL(/.*\/auditor/);
    await expect(page.locator('[data-testid="sidebar-username"]')).toContainText('demo_auditor');
    await expect(page.locator('[data-testid="sidebar-role-badge"]')).toContainText('Auditor');
  });
});