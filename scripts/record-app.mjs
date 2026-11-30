/**
 * Uses the real nts app (?app=1) with Playwright: captures four stills of the
 * session and records the product film, then encodes mp4/webm + poster.
 *
 * Needs a built site served at APP_URL (defaults to vite preview on 4173).
 */
import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
import { mkdir, rm, stat } from 'node:fs/promises';
import ffmpeg from '@ffmpeg-installer/ffmpeg';

const URL = process.env.APP_URL ?? 'http://127.0.0.1:4173/?app=1';
const RAW_DIR = '.preview/raw-app';
const OUT = 'public/media';
const VIDEO = { width: 1280, height: 800 };

await rm(RAW_DIR, { recursive: true, force: true });
await mkdir(RAW_DIR, { recursive: true });
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: VIDEO,
  deviceScaleFactor: 2,
  reducedMotion: 'no-preference',
  recordVideo: { dir: RAW_DIR, size: VIDEO },
});
const page = await context.newPage();
page.setDefaultTimeout(20000);

await page.goto(URL, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1200);

const shot = async (name) => {
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log(`still: ${name}.png`);
};

const body = page.locator('.nts-body');
await body.click();
await page.keyboard.press('Control+End');
await page.keyboard.press('Enter');
await page.keyboard.press('Enter');
await page.keyboard.type('El margen no es un adorno: es donde decides qué importa.', { delay: 16 });
await page.waitForTimeout(700);
await shot('nts-escribir');

const tagInput = page.locator('.nts-tag-form input');
await tagInput.click();
await tagInput.pressSequentially('tren', { delay: 90 });
await page.keyboard.press('Enter');
await page.waitForTimeout(500);

await page.locator('.nts-quote button').click();
await page.waitForTimeout(900);
await shot('nts-margen');

await page.keyboard.press('Control+k');
await page.locator('.nts-palette-input').waitFor({ state: 'visible' });
await page.waitForTimeout(400);
await page.locator('.nts-palette-input').pressSequentially('caf', { delay: 110 });
await page.waitForTimeout(1000);
await shot('nts-buscar');

await page.keyboard.press('Enter');
await page.waitForTimeout(1200);
await page.mouse.move(900, 520);
await page.waitForTimeout(600);
await shot('nts-volver');
await page.waitForTimeout(1500);

const video = page.video();
await page.close();
await context.close();
await browser.close();

const rawPath = await video.path();
const rawStat = await stat(rawPath);
console.log(`raw video: ${rawPath} (${(rawStat.size / 1024 / 1024).toFixed(1)} MB)`);

const ff = (args) => {
  const result = spawnSync(ffmpeg.path, args, { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`ffmpeg failed: ${args.join(' ')}`);
};

ff([
  '-y',
  '-ss',
  '1.4',
  '-i',
  rawPath,
  '-t',
  '12',
  '-c:v',
  'libx264',
  '-preset',
  'slow',
  '-crf',
  '24',
  '-pix_fmt',
  'yuv420p',
  '-movflags',
  '+faststart',
  '-an',
  `${OUT}/nts-film.mp4`,
]);

ff(['-y', '-ss', '11.4', '-i', rawPath, '-frames:v', '1', '-q:v', '3', `${OUT}/nts-film.jpg`]);

for (const file of ['nts-film.mp4', 'nts-film.jpg']) {
  const info = await stat(`${OUT}/${file}`);
  console.log(`${file}: ${(info.size / 1024).toFixed(0)} kB`);
}
