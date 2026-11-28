import { test, expect } from '@playwright/test';
import { AUDITOR_USERNAME, AUDITOR_PASSWORD } from './credentials';

test.describe('Role-Based Access Control (RBAC) Restrictions', () => {
  test('auditor has read-only access and cannot load or unload pallets', async ({ page }) => {
    // Login as auditor
    await page.goto('/login');
    await page.fill('[data-testid="username-input"]', AUDITOR_USERNAME);
    await page.fill('[data-testid="password-input"]', AUDITOR_PASSWORD);
    await page.click('[data-testid="login-submit-button"]');

    // Auditor starts at auditor dashboard
    await expect(page).toHaveURL(/.*\/auditor/);

    // Navigate to warehouse map
    await page.click('[data-testid="nav-warehouse"]');
    await expect(page).toHaveURL(/.*\/warehouse/);

    // Load Pallet button should NOT be rendered
    await expect(page.locator('[data-testid="open-load-dialog-button"]')).not.toBeVisible();

    // Inspect an occupied cell
    const occupiedCell = page.locator('[data-testid^="cell-"]:has-text("OCCUPIED")').first();
    await occupiedCell.click();

    // Detail modal opens for inspection
    await expect(page.locator('text=Location Inspection')).toBeVisible();

    // Unload button must NOT be visible to Auditor
    await expect(page.locator('[data-testid="modal-unload-button"]')).not.toBeVisible();

    // User management link must NOT be visible in sidebar
    await expect(page.locator('[data-testid="nav-users"]')).not.toBeVisible();

    // Attempt direct navigation to /users
    await page.goto('/users');
    // Should be redirected away or blocked from users page
    await expect(page).not.toHaveURL(/\/users$/);
  });
});