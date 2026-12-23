import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const BASE_URL = 'https://bungatest.github.io/hotel-bms/';
const VIDEO_DIR = 'demo-videos/';

async function wait(page, ms) {
  await page.waitForTimeout(ms);
}

async function safeClick(locator, label) {
  try {
    if (await locator.first().isVisible({ timeout: 3000 })) {
      await locator.first().click({ timeout: 5000 });
      console.log(`[DEMO] Clicked: ${label}`);
      return true;
    }
  } catch (err) {
    console.warn(`[DEMO] Skip click "${label}": ${err.message}`);
  }
  return false;
}

async function main() {
  await mkdir(VIDEO_DIR, { recursive: true });

  console.log('[DEMO] Launching headless Chromium with SwiftShader WebGL...');
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
    ],
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: VIDEO_DIR,
      size: { width: 1280, height: 720 },
    },
  });

  const page = await context.newPage();
  const video = page.video();

  try {
    console.log(`[DEMO] Opening ${BASE_URL}`);
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await wait(page, 3500);

    // Smooth scroll down on Dashboard to showcase KPI, ECharts, and Simulation Control Panel
    await page.evaluate(() => window.scrollTo({ top: 450, behavior: 'smooth' }));
    await wait(page, 2500);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await wait(page, 1800);

    // Electrical & SLD (/energy)
    await safeClick(page.getByRole('link', { name: /Electrical/i }), 'Electrical nav');
    await wait(page, 3000);
    await safeClick(page.getByRole('button', { name: /Pilih SDP/i }), 'SLD node SDP');
    await wait(page, 2200);

    // Utilities (/utilities)
    await safeClick(page.getByRole('link', { name: /Utilities/i }), 'Utilities nav');
    await wait(page, 3000);
    await safeClick(page.getByRole('button', { name: /Chiller 01/i }), 'Chiller 01 card');
    await wait(page, 2200);

    // 3D Digital Twin (/twin)
    await safeClick(page.getByRole('link', { name: /3D Twin/i }), '3D Twin nav');
    await wait(page, 3000);
    await safeClick(page.getByRole('button', { name: /^Interior$/i }), 'Interior mode');
    await wait(page, 2800);
    await safeClick(page.getByRole('button', { name: /B1/i }), 'Floor B1');
    await wait(page, 2500);

    // Select Pump 01 via dropdown (works reliably in headless)
    const eqSelect = page.locator('nav[aria-label="Pilih lantai"] select');
    if (await eqSelect.isVisible({ timeout: 2500 }).catch(() => false)) {
      await eqSelect.selectOption('pump-01');
      console.log('[DEMO] Selected equipment: pump-01');
      await wait(page, 2500);

      // Inject fault from the floating telemetry modal
      await safeClick(page.locator('[data-telemetry-panel]').getByRole('button', { name: /^Fault$/i }), 'Modal Fault button (Pump-01)');
      await wait(page, 3000);
    } else {
      // Fallback: inject from page-level Critical button
      await safeClick(page.getByRole('button', { name: /Critical/i }), 'Critical fault button');
      await wait(page, 2800);
    }

    // Show Alarms page (/alarms)
    await safeClick(page.getByRole('link', { name: /Alarms/i }), 'Alarms nav');
    await wait(page, 3200);
    await safeClick(page.getByRole('button', { name: /Acknowledge/i }), 'Acknowledge alarm');
    await wait(page, 2200);

    // Show History page (/history)
    await safeClick(page.getByRole('link', { name: /History/i }), 'History nav');
    await wait(page, 3000);

    // Return to Dashboard and Reset
    await safeClick(page.getByRole('link', { name: /Overview/i }), 'Overview nav');
    await wait(page, 2200);
    await safeClick(page.getByRole('button', { name: /^Reset$/i }), 'Reset simulation');
    await wait(page, 2500);

    console.log('[DEMO] Recording flow complete. Closing browser to finalize video...');
  } finally {
    await context.close();
    await browser.close();
  }

  if (video) {
    const videoPath = await video.path();
    console.log(`[DEMO] Video saved to: ${videoPath}`);
  } else {
    console.warn('[DEMO] No video object returned by Playwright.');
  }
}

main().catch((error) => {
  console.error('[DEMO] Recording failed:', error);
  process.exitCode = 1;
});
