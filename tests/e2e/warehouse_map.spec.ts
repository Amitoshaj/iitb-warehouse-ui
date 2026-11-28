import { test, expect } from '@playwright/test';
import { TECHNICIAN_USERNAME, TECHNICIAN_PASSWORD } from './credentials';

test.describe('5x5 Warehouse Spatial Grid Inspection & Sync', () => {
  test.beforeEach(async ({ page }) => {
    // Login as technician
    await page.goto('/login');
    await page.fill('[data-testid="username-input"]', TECHNICIAN_USERNAME);
    await page.fill('[data-testid="password-input"]', TECHNICIAN_PASSWORD);
    await page.click('[data-testid="login-submit-button"]');
    await expect(page).toHaveURL(/.*\/warehouse/);
  });

  test('renders 25 cells (5x5 grid) with A1 as the dedicated transfer point', async ({ page }) => {
    // Verify grid title and description
    await expect(page.locator('text=5×5 Warehouse Spatial Grid')).toBeVisible();

    // Verify A1 Transfer Point cell
    const cellA1 = page.locator('[data-testid="cell-A1"]');
    await expect(cellA1).toBeVisible();
    await expect(cellA1).toContainText('TRANSFER POINT');
    await expect(cellA1).toContainText('A1');

    // Verify all 25 cells are rendered
    const cols = ['A', 'B', 'C', 'D', 'E'];
    const rows = [1, 2, 3, 4, 5];
    for (const c of cols) {
      for (const r of rows) {
        const cell = page.locator(`[data-testid="cell-${c}${r}"]`);
        await expect(cell).toBeVisible();
      }
    }
  });

  test('clicking an occupied cell opens the CellDetailModal with pallet information', async ({ page }) => {
    // Find an occupied cell
    const occupiedCell = page.locator('[data-testid^="cell-"]:has-text("OCCUPIED")').first();
    await expect(occupiedCell).toBeVisible();

    await occupiedCell.click();

    // Check modal opens
    await expect(page.locator('text=Location Inspection')).toBeVisible();
    await expect(page.locator('text=Pallet Number')).toBeVisible();
    await expect(page.locator('text=Close')).toBeVisible();

    // Close modal
    await page.click('button:has-text("Close")');
    await expect(page.locator('text=Location Inspection')).not.toBeVisible();
  });

  test('manual sync button triggers data refresh without reloading page', async ({ page }) => {
    const syncButton = page.locator('button:has-text("Sync Now")');
    await expect(syncButton).toBeVisible();
    await syncButton.click();

    // Should still be on the warehouse map with 25 cells visible
    await expect(page.locator('[data-testid="cell-A1"]')).toBeVisible();
  });
});