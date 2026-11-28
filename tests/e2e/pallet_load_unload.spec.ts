import { test, expect } from '@playwright/test';
import { TECHNICIAN_USERNAME, TECHNICIAN_PASSWORD } from './credentials';

test.describe('Transactional Pallet Loading and Unloading Lifecycle', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('[data-testid="username-input"]', TECHNICIAN_USERNAME);
    await page.fill('[data-testid="password-input"]', TECHNICIAN_PASSWORD);
    await page.click('[data-testid="login-submit-button"]');
    await expect(page).toHaveURL(/.*\/warehouse/);
  });

  test('completes full load and unload cycle for an inventory pallet', async ({ page }) => {
    const uniqueId = Math.floor(1000 + Math.random() * 9000);
    const testPalletNumber = `PLT-E2E-${uniqueId}`;
    const testBarcode = `BC-E2E-${uniqueId}`;
    const testProductName = `High Precision Sensor Kit ${uniqueId}`;

    // Click Load Pallet button
    await page.click('[data-testid="open-load-dialog-button"]');

    // Fill the dialog form
    await expect(page.locator('text=Load New Pallet into Warehouse')).toBeVisible();
    await page.fill('[data-testid="load-pallet-number-input"]', testPalletNumber);
    await page.fill('[data-testid="load-barcode-input"]', testBarcode);
    await page.fill('[data-testid="load-product-name-input"]', testProductName);
    await page.fill('[data-testid="load-quantity-input"]', '42');

    // Get the destination cell selected in dropdown
    const destCellCode = await page.inputValue('[data-testid="load-destination-select"]');
    expect(destCellCode).not.toBe('A1');
    expect(destCellCode).toBeTruthy();

    // Submit loading
    await page.click('[data-testid="submit-load-pallet-button"]');

    // Verify success toast
    const toast = page.locator('[data-testid="action-feedback-toast"]');
    await expect(toast).toBeVisible({ timeout: 10000 });
    await expect(toast).toContainText('successfully loaded');

    // Verify cell is now occupied with our pallet
    const targetCell = page.locator(`[data-testid="cell-${destCellCode}"]`);
    await expect(targetCell).toContainText('OCCUPIED');
    await expect(targetCell).toContainText(testPalletNumber);

    // Now unload the pallet from this cell
    await targetCell.click();

    // Verify CellDetailModal opens and displays modal unload button
    await expect(page.locator('text=Location Inspection')).toBeVisible();
    await expect(page.locator('[data-testid="modal-unload-button"]')).toBeVisible();

    // Click Unload Pallet button in modal
    await page.click('[data-testid="modal-unload-button"]');

    // Confirmation dialog should appear
    await expect(page.locator('text=Confirm Pallet Unload')).toBeVisible();
    await page.click('[data-testid="confirm-unload-button"]');

    // Verify success toast
    await expect(toast).toBeVisible({ timeout: 10000 });
    await expect(toast).toContainText('successfully unloaded');

    // Verify the cell is now FREE
    await expect(targetCell).toContainText('FREE');
  });
});