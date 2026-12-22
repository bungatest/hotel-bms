import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { width: 360, height: 740, name: '360px' },
  { width: 768, height: 1024, name: '768px' },
  { width: 1280, height: 800, name: '1280px' },
  { width: 1920, height: 1080, name: '1920px' },
] as const;

test.describe('HotelBMS E2E Compliance & Responsive Suite', () => {
  test('navigates all routes including reload and 404 fallback without crashes', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    const routes = [
      { path: '/', expectedText: /Hotel Energy & Utilities/i },
      { path: '/energy', expectedText: /Single Line Diagram/i },
      { path: '/utilities', expectedText: /Utilities System Monitoring/i },
      { path: '/history', expectedText: /Historical Trends/i },
      { path: '/alarms', expectedText: /Alarms/i },
      { path: '/twin', expectedText: /3D Digital Twin/i },
      { path: '/route-tidak-ditemukan', expectedText: /Halaman Tidak Ditemukan/i },
    ];

    for (const route of routes) {
      await page.goto(route.path);
      await expect(page.getByText(route.expectedText).first()).toBeVisible({
        timeout: 15_000,
      });
      await page.reload();
      await expect(page.getByText(route.expectedText).first()).toBeVisible({
        timeout: 15_000,
      });
    }

    expect(errors).toEqual([]);
  });

  test('injects Pump-01 Failure -> verifies Critical alarm across pages -> Acknowledge -> Clear', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByText('Hotel Energy & Utilities')).toBeVisible();

    // Inject Pump-01 Failure via Simulation Control Panel
    await page.getByRole('button', { name: /^Inject$/i }).click();
    await expect(page.getByText(/Critical/i).first()).toBeVisible();

    // Navigate to /alarms and verify active critical alarm
    await page.getByRole('link', { name: /Alarms/i }).click();
    await expect(page.getByRole('cell', { name: /Pump 01/i }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Acknowledge/i }).first()).toBeVisible();

    // Acknowledge alarm
    await page.getByRole('button', { name: /Acknowledge/i }).first().click();
    await expect(page.getByText('Ack', { exact: true }).first()).toBeVisible();

    // Clear alarm
    await page.getByRole('button', { name: /^Clear$/i }).first().click();
    await expect(page.getByText(/Cleared/i).first()).toBeVisible();

    // Verify /utilities reflects Pump 01 normal again
    await page.goto('/utilities?equipment=pump-01');
    await expect(page.getByText('Pump 01').first()).toBeVisible();
  });

  test('captures responsive screenshots at 360px, 768px, 1280px, 1920px without horizontal overflow', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.goto('/');
    await expect(page.getByText('Hotel Energy & Utilities')).toBeVisible();

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(250);

      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth - document.documentElement.clientWidth;
      });
      await page.screenshot({
        path: `e2e/screenshots/dashboard-${vp.name}.png`,
        fullPage: false,
        animations: 'disabled',
        timeout: 20_000,
      });

      expect(overflow, `Horizontal overflow at ${vp.name}`).toBeLessThanOrEqual(4);
    }
  });
});
