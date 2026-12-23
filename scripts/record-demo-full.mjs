import { spawnSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

const BASE_URL = 'https://bungatest.github.io/hotel-bms/';
const VIDEO_DIR = 'demo-videos/';

let startTimeMs = Date.now();

function formatElapsed() {
  const totalSec = Math.floor((Date.now() - startTimeMs) / 1000);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function logStep(message) {
  console.log(`[${formatElapsed()}] ${message}`);
}

async function wait(page, ms) {
  await page.waitForTimeout(ms);
}

async function smoothScroll(page, deltaY, durationMs = 1200) {
  const steps = Math.max(12, Math.round(durationMs / 45));
  const stepY = deltaY / steps;
  for (let i = 0; i < steps; i += 1) {
    await page.evaluate((y) => window.scrollBy(0, y), stepY);
    await wait(page, durationMs / steps);
  }
}

async function smoothMoveToPoint(page, targetX, targetY, steps = 18) {
  const cur = await page.evaluate(() => ({
    x: window.__demoCursorPos?.x ?? 640,
    y: window.__demoCursorPos?.y ?? 360,
  }));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const ease = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    const nx = cur.x + (targetX - cur.x) * ease;
    const ny = cur.y + (targetY - cur.y) * ease;
    await page.mouse.move(nx, ny);
    await wait(page, 18);
  }
}

async function smoothHover(page, locator, label, pauseAfterMs = 2200) {
  try {
    const el = locator.first();
    if (!(await el.isVisible({ timeout: 2500 }).catch(() => false))) return false;
    await el.scrollIntoViewIfNeeded().catch(() => {});
    const box = await el.boundingBox();
    if (!box) return false;
    await smoothMoveToPoint(page, box.x + box.width / 2, box.y + box.height / 2);
    logStep(`Hover: ${label}`);
    await wait(page, pauseAfterMs);
    return true;
  } catch (err) {
    console.warn(`[${formatElapsed()}] Skip hover "${label}": ${err.message}`);
    return false;
  }
}

async function smoothMoveAndClick(page, locator, label, pauseAfterMs = 3500) {
  try {
    const el = locator.first();
    if (!(await el.isVisible({ timeout: 3000 }).catch(() => false))) return false;
    await el.scrollIntoViewIfNeeded().catch(() => {});
    const box = await el.boundingBox();
    if (!box) {
      await el.click({ timeout: 5000 });
    } else {
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      await smoothMoveToPoint(page, cx, cy);
      await wait(page, 180);
      await page.mouse.click(cx, cy);
    }
    logStep(`Klik: ${label}`);
    await wait(page, pauseAfterMs);
    return true;
  } catch (err) {
    console.warn(`[${formatElapsed()}] Skip klik "${label}": ${err.message}`);
    return false;
  }
}

async function dragCanvas(page, dx, dy, steps = 22) {
  try {
    const canvas = page.locator('canvas').first();
    if (!(await canvas.isVisible({ timeout: 3000 }).catch(() => false))) return;
    const box = await canvas.boundingBox();
    if (!box) return;
    const sx = box.x + box.width / 2;
    const sy = box.y + box.height / 2;
    await smoothMoveToPoint(page, sx, sy, 14);
    await page.mouse.down();
    for (let i = 1; i <= steps; i += 1) {
      await page.mouse.move(sx + (dx * i) / steps, sy + (dy * i) / steps);
      await wait(page, 35);
    }
    await page.mouse.up();
  } catch (err) {
    console.warn(`[${formatElapsed()}] Skip drag canvas: ${err.message}`);
  }
}

async function injectDemoCursor(page) {
  await page.addInitScript(() => {
    window.__demoCursorPos = { x: 640, y: 360 };

    function mountCursor() {
      if (document.getElementById('__demo-cursor')) return;
      const style = document.createElement('style');
      style.textContent = `
        #__demo-cursor {
          position: fixed;
          width: 18px;
          height: 18px;
          border-radius: 9999px;
          background: rgba(242, 106, 15, 0.85);
          border: 2.5px solid #ffffff;
          box-shadow: 0 2px 10px rgba(0,0,0,0.35);
          pointer-events: none;
          z-index: 2147483647;
          transform: translate(-50%, -50%);
          transition: transform 0.08s ease;
        }
        .__demo-ripple {
          position: fixed;
          width: 14px;
          height: 14px;
          border-radius: 9999px;
          border: 2.5px solid #F26A0F;
          background: rgba(242, 106, 15, 0.25);
          pointer-events: none;
          z-index: 2147483646;
          transform: translate(-50%, -50%) scale(1);
          animation: __demoRippleAnim 0.55s ease-out forwards;
        }
        @keyframes __demoRippleAnim {
          to {
            transform: translate(-50%, -50%) scale(4.2);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);

      const dot = document.createElement('div');
      dot.id = '__demo-cursor';
      dot.style.left = `${window.__demoCursorPos.x}px`;
      dot.style.top = `${window.__demoCursorPos.y}px`;
      document.body.appendChild(dot);

      document.addEventListener(
        'mousemove',
        (event) => {
          window.__demoCursorPos = { x: event.clientX, y: event.clientY };
          dot.style.left = `${event.clientX}px`;
          dot.style.top = `${event.clientY}px`;
        },
        { passive: true },
      );

      document.addEventListener(
        'mousedown',
        (event) => {
          const ripple = document.createElement('div');
          ripple.className = '__demo-ripple';
          ripple.style.left = `${event.clientX}px`;
          ripple.style.top = `${event.clientY}px`;
          document.body.appendChild(ripple);
          setTimeout(() => ripple.remove(), 600);
        },
        { passive: true },
      );
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountCursor);
    } else {
      mountCursor();
    }
  });
}

async function main() {
  await mkdir(VIDEO_DIR, { recursive: true });
  startTimeMs = Date.now();

  logStep('Meluncurkan headless Chromium (SwiftShader WebGL)...');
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
  await injectDemoCursor(page);
  const video = page.video();

  try {
    // =========================================================
    // BABAK 1 — Main SCADA Dashboard (/) [~60 detik]
    // =========================================================
    logStep('BABAK 1: Membuka Main SCADA Dashboard (/)...');
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await wait(page, 10_000); // Menunggu beberapa tick update otomatis

    await smoothHover(page, page.getByText(/Ringkasan Energi/i), 'Card Ringkasan Energi', 5000);
    await smoothHover(page, page.getByText(/Status Peralatan/i), 'Card Status Peralatan', 5000);
    await smoothHover(page, page.getByText(/Alarm Aktif/i), 'Panel Alarm Aktif', 4500);

    await smoothScroll(page, 460, 2200);
    await wait(page, 5500);

    // Hover KPI & grafik ECharts
    await smoothHover(page, page.getByText(/Total Energy/i), 'KPI Total Energy', 4000);
    await smoothHover(page, page.getByText(/Real-Time Demand/i), 'KPI Real-Time Demand', 4000);
    await smoothHover(page, page.getByText(/Voltage/i), 'KPI Voltage', 3500);
    await smoothHover(page, page.getByText(/Power Factor/i), 'KPI Power Factor', 3500);

    await smoothScroll(page, 380, 1800);
    await wait(page, 6000);

    // Gerakkan mouse di atas grafik ECharts agar tooltip muncul
    await smoothHover(page, page.locator('canvas').nth(1), 'Grafik ECharts Demand', 5000);
    await wait(page, 4000);

    // =========================================================
    // BABAK 2 — Simulation Control Panel [~45 detik]
    // =========================================================
    logStep('BABAK 2: Menguji Simulation Control Panel (Pause, Start, Speed)...');
    await smoothScroll(page, 360, 1600);
    await wait(page, 4000);

    await smoothMoveAndClick(page, page.getByRole('button', { name: /^Pause$/i }).last(), 'Pause Simulation', 7000);
    await smoothMoveAndClick(page, page.getByRole('button', { name: /^Start$/i }).last(), 'Start Simulation', 5000);
    await smoothMoveAndClick(page, page.getByRole('button', { name: /^2x$/i }).last(), 'Speed 2x', 6500);
    await smoothMoveAndClick(page, page.getByRole('button', { name: /^4x$/i }).last(), 'Speed 4x', 9500);
    await smoothMoveAndClick(page, page.getByRole('button', { name: /^1x$/i }).last(), 'Kembali ke Speed 1x', 6000);

    // Scroll kembali ke atas
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await wait(page, 2500);

    // =========================================================
    // BABAK 3 — 3D Digital Twin (/twin) [~90 detik]
    // =========================================================
    logStep('BABAK 3: Membuka 3D Digital Twin (/twin)...');
    await smoothMoveAndClick(page, page.getByRole('link', { name: /3D Twin/i }), 'Navbar 3D Twin', 6000);

    // Rotate & Zoom mode Eksterior
    logStep('BABAK 3: Rotate & Zoom mode Eksterior...');
    await dragCanvas(page, -140, 20, 24);
    await wait(page, 4000);
    await dragCanvas(page, 180, -30, 24);
    await wait(page, 4000);
    await page.mouse.wheel(0, -180);
    await wait(page, 2500);
    await page.mouse.wheel(0, 180);
    await wait(page, 3000);

    // Pindah ke Interior cutaway
    await smoothMoveAndClick(page, page.getByRole('button', { name: /^Interior$/i }), 'Mode Interior Cutaway', 7000);

    // Filter lantai satu per satu
    const floorButtons = ['B1', 'GF', 'L4', 'RF', 'ALL'];
    for (const fl of floorButtons) {
      await smoothMoveAndClick(
        page,
        page.locator('nav[aria-label="Pilih lantai"]').getByRole('button', { name: new RegExp(fl, 'i') }),
        `Filter lantai ${fl}`,
        5500,
      );
    }

    // Pilih equipment lewat dropdown agar floating dark-glass modal muncul
    const twinSelect = page.locator('nav[aria-label="Pilih lantai"] select');
    if (await twinSelect.isVisible({ timeout: 2500 }).catch(() => false)) {
      for (const eq of ['tank-01', 'pump-01', 'chiller-01']) {
        await twinSelect.selectOption(eq);
        logStep(`Membuka Telemetry Modal: ${eq}`);
        await wait(page, 7000);
      }
      await smoothMoveAndClick(page, page.getByRole('button', { name: /Tutup telemetri/i }), 'Tutup modal telemetri', 3000);
    } else {
      await wait(page, 8000);
    }

    await smoothMoveAndClick(page, page.getByRole('button', { name: /Reset View/i }), 'Reset View 3D', 4500);

    // =========================================================
    // BABAK 4 — Energy Monitoring & SLD (/energy) [~65 detik]
    // =========================================================
    logStep('BABAK 4: Membuka Energy Monitoring & SLD (/energy)...');
    await smoothMoveAndClick(page, page.getByRole('link', { name: /Electrical/i }), 'Navbar Electrical', 6000);

    const sldNodes = [
      { label: 'Solar PV', re: /Pilih Solar PV/i },
      { label: 'MDP', re: /Pilih MDP/i },
      { label: 'Generator', re: /Pilih Generator/i },
      { label: 'SDP', re: /Pilih SDP/i },
      { label: 'Power Meter', re: /Pilih Power Meter/i },
    ];
    for (const node of sldNodes) {
      await smoothMoveAndClick(page, page.getByRole('button', { name: node.re }), `SLD Node ${node.label}`, 6000);
    }

    await smoothScroll(page, 420, 2000);
    await wait(page, 7000);
    await smoothScroll(page, 420, 2000);
    await wait(page, 7000);
    await smoothScroll(page, 380, 1800);
    await wait(page, 6000);

    // =========================================================
    // BABAK 5 — Utilities Monitoring (/utilities) [~65 detik]
    // =========================================================
    logStep('BABAK 5: Membuka Utilities Monitoring (/utilities)...');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await wait(page, 1800);
    await smoothMoveAndClick(page, page.getByRole('link', { name: /Utilities/i }), 'Navbar Utilities', 6000);

    const utilityNames = ['Chiller 01', 'Pump 01', 'Pump 02', 'Water Tank', 'Cooling Tower', 'HVAC'];
    for (const name of utilityNames) {
      await smoothMoveAndClick(page, page.getByRole('button', { name: new RegExp(name, 'i') }), `Kartu ${name}`, 5500);
    }

    await smoothScroll(page, 460, 2000);
    await wait(page, 7500);
    await smoothScroll(page, 420, 2000);
    await wait(page, 7000);

    // =========================================================
    // BABAK 6 — Manual Fault Injection End-to-End [~90 detik]
    // =========================================================
    logStep('BABAK 6: Skenario Kritis — Manual Fault Injection End-to-End...');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await wait(page, 1800);
    await smoothMoveAndClick(page, page.getByRole('link', { name: /Overview/i }), 'Kembali ke Overview', 4500);

    // Injeksi Fault 1: Pump-01 Failure via tombol cepat / panel
    await smoothScroll(page, 720, 2000);
    await wait(page, 2500);
    await smoothMoveAndClick(page, page.getByRole('button', { name: /^Inject$/i }), 'Inject Pump-01 Failure', 6000);

    // Scroll ke atas lihat perubahan status Critical di Dashboard & 3D
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await wait(page, 6500);

    // Injeksi Fault 2 & 3 dari 3D Twin modal
    await smoothMoveAndClick(page, page.getByRole('link', { name: /3D Twin/i }), 'Buka 3D Twin untuk verifikasi merah', 4500);
    await smoothMoveAndClick(page, page.getByRole('button', { name: /^Interior$/i }), 'Mode Interior 3D', 4500);
    const twinSelect2 = page.locator('nav[aria-label="Pilih lantai"] select');
    if (await twinSelect2.isVisible({ timeout: 2500 }).catch(() => false)) {
      await twinSelect2.selectOption('pump-01');
      logStep('Verifikasi Pump-01 CRITICAL merah di 3D Twin');
      await wait(page, 7500);

      await twinSelect2.selectOption('chiller-01');
      await wait(page, 2500);
      await smoothMoveAndClick(
        page,
        page.locator('[data-telemetry-panel]').getByRole('button', { name: /^Fault$/i }),
        'Inject Chiller High Temperature',
        7500,
      );

      await twinSelect2.selectOption('tank-01');
      await wait(page, 2500);
      await smoothMoveAndClick(
        page,
        page.locator('[data-telemetry-panel]').getByRole('button', { name: /^Fault$/i }),
        'Inject Low Water Tank Level',
        7000,
      );
    }

    // Verifikasi sinkronisasi di Utilities
    await smoothMoveAndClick(page, page.getByRole('link', { name: /Utilities/i }), 'Cek sinkronisasi di Utilities', 6500);

    // Buka Alarms, Acknowledge & Clear
    await smoothMoveAndClick(page, page.getByRole('link', { name: /Alarms/i }), 'Buka halaman Alarms', 7000);
    await smoothMoveAndClick(page, page.getByRole('button', { name: /Acknowledge/i }).first(), 'Acknowledge alarm pertama', 5500);
    await smoothMoveAndClick(page, page.getByRole('button', { name: /^Clear$/i }).first(), 'Clear alarm pertama', 5500);

    // =========================================================
    // BABAK 7 — Historical Data (/history) & Penutup [~45 detik]
    // =========================================================
    logStep('BABAK 7: Membuka Historical Data (/history)...');
    await smoothMoveAndClick(page, page.getByRole('link', { name: /History/i }), 'Navbar History', 6000);

    const histSelect = page.locator('select').first();
    if (await histSelect.isVisible({ timeout: 2500 }).catch(() => false)) {
      await histSelect.selectOption('mdp-01').catch(() => {});
      logStep('Filter equipment History: mdp-01');
      await wait(page, 5000);
    }

    await smoothMoveAndClick(page, page.getByRole('button', { name: /30 Hari/i }), 'Filter periode 30 Hari', 6000);
    await smoothScroll(page, 460, 2000);
    await wait(page, 7000);
    await smoothScroll(page, 380, 1800);
    await wait(page, 6000);

    // Kembali ke Dashboard utama & Reset
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await wait(page, 1800);
    await smoothMoveAndClick(page, page.getByRole('link', { name: /Overview/i }), 'Kembali ke Overview', 4500);
    await smoothMoveAndClick(page, page.getByRole('button', { name: /^Reset$/i }).first(), 'Reset Simulation ke kondisi normal', 7000);

    logStep('Selesai seluruh babak demo. Menutup browser untuk memfinalisasi video...');
  } finally {
    await context.close();
    await browser.close();
  }

  const totalSec = Math.floor((Date.now() - startTimeMs) / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  console.log(`\n=== HASIL PEREKAMAN ===`);
  console.log(`Total durasi: ${mins} menit ${secs} detik (${totalSec} detik)`);

  if (video) {
    const videoPath = await video.path();
    console.log(`File WebM   : ${videoPath}`);

    const ffmpegCheck = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
    if (ffmpegCheck.status === 0) {
      const mp4Path = videoPath.replace(/\.webm$/i, '.mp4');
      console.log(`ffmpeg terdeteksi. Mengonversi ke MP4: ${path.basename(mp4Path)}...`);
      const conv = spawnSync(
        'ffmpeg',
        ['-y', '-i', videoPath, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4Path],
        { stdio: 'inherit' },
      );
      if (conv.status === 0) {
        console.log(`File MP4    : ${mp4Path}`);
      } else {
        console.warn('Konversi ffmpeg gagal; gunakan file .webm yang sudah tersimpan.');
      }
    } else {
      console.log('ffmpeg tidak terdeteksi di PATH. File .webm siap diedit/dikonversi.');
    }
  }
}

main().catch((error) => {
  console.error('[DEMO] Recording failed:', error);
  process.exitCode = 1;
});
