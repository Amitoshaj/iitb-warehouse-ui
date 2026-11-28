import { test, expect } from '@playwright/test';

test.describe('Admin User & Operator Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('[data-testid="username-input"]', 'demo_admin');
    await page.fill('[data-testid="password-input"]', 'Admin@12345');
    await page.click('[data-testid="login-submit-button"]');
    await expect(page).toHaveURL(/.*\/warehouse/);
  });

  test('admin can access user management and create a new operator', async ({ page }) => {
    // Navigate to User Management
    await page.click('[data-testid="nav-users"]');
    await expect(page).toHaveURL(/.*\/users/);

    await expect(page.locator('text=Operator & User Administration')).toBeVisible();

    // Verify existing demo accounts are present in the table
    const tableBody = page.locator('tbody');
    await expect(tableBody.locator('text=demo_admin').first()).toBeVisible();
    await expect(tableBody.locator('text=demo_auditor').first()).toBeVisible();
    await expect(tableBody.locator('text=demo_technician').first()).toBeVisible();

    // Create a new operator
    const unique = Math.floor(1000 + Math.random() * 9000);
    const newUsername = `operator_${unique}`;

    await page.click('[data-testid="create-user-button"]');
    await expect(page.locator('text=Add New Warehouse Operator')).toBeVisible();

    await page.fill('[data-testid="create-user-username"]', newUsername);
    await page.fill('[data-testid="create-user-email"]', `${newUsername}@iitb.local`);
    await page.fill('[data-testid="create-user-password"]', 'Operator@12345');
    await page.selectOption('[data-testid="create-user-role"]', 'TECHNICIAN');

    await page.click('[data-testid="create-user-submit"]');

    // Verify success feedback and new user in table
    await expect(tableBody.locator(`text=${newUsername}`).first()).toBeVisible({ timeout: 10000 });
  });
});