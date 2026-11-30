/**
 * Records the product film from the real demo, then encodes mp4/webm + poster.
 * Requires a built site served at FILM_URL (defaults to vite preview on 4173).
 */
import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
import { mkdir, copyFile, rm, stat } from 'node:fs/promises';
import ffmpeg from '@ffmpeg-installer/ffmpeg';

const URL = process.env.FILM_URL ?? 'http://127.0.0.1:4173/?v=a';
const RAW_DIR = '.preview/raw';
const OUT = 'public/media';
const VIDEO = { width: 1120, height: 630 };

await rm(RAW_DIR, { recursive: true, force: true });
await mkdir(RAW_DIR, { recursive: true });
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: VIDEO,
  deviceScaleFactor: 1,
  reducedMotion: 'no-preference',
  recordVideo: { dir: RAW_DIR, size: VIDEO },
});
const page = await context.newPage();
page.setDefaultTimeout(15000);

await page.goto(URL, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);

/* Film mode: only the demo frame on paper, no chrome around it. */
await page.addStyleTag({
  content: `
    .topbar, .hero, .problem, .demo-head, .film-section, .chapters,
    .manifesto, .closing, .footer { display: none !important; }
    .demo { padding: 20px !important; border: 0 !important; min-height: 630px; display: flex; align-items: center; }
    .demo-frame { width: 100%; min-height: 460px !important; }
    .site { overflow: visible !important; }
    .demo-title:focus-visible, .demo-body:focus-visible,
    .tag-form input:focus-visible, .palette-input:focus-visible { outline: none !important; }
  `,
});
await page.waitForTimeout(700);

await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(500);

const title = page.locator('.demo-title');
await title.click();
await page.keyboard.press('Control+a');
await title.pressSequentially('Lo que apunté en el tren', { delay: 55 });
await page.waitForTimeout(250);

const body = page.locator('.demo-body');
await body.click();
await page.keyboard.press('Control+a');
await page.keyboard.type('El tren de las 7:40. La diferencia entre apuntar y recordar:', { delay: 22 });
await page.keyboard.press('Enter');
await page.keyboard.type('apuntar es decidir que eso importa.', { delay: 22 });
await page.waitForTimeout(500);

const tagInput = page.locator('.demo-rail .tag-form input');
await tagInput.click();
await tagInput.pressSequentially('viaje', { delay: 90 });
await page.keyboard.press('Enter');
await page.waitForTimeout(600);

await page.keyboard.press('Control+k');
await page.locator('.palette-input').waitFor({ state: 'visible' });
await page.waitForTimeout(250);
await page.locator('.palette-input').pressSequentially('cafe', { delay: 120 });
await page.waitForTimeout(800);
await page.keyboard.press('Enter');
await page.waitForTimeout(700);
await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : undefined));
await page.waitForTimeout(1400);

const video = page.video();
await page.close();
await context.close();
await browser.close();

const rawPath = await video.path();
const rawStat = await stat(rawPath);
console.log(`raw video: ${rawPath} (${(rawStat.size / 1024 / 1024).toFixed(1)} MB)`);

await copyFile(rawPath, `${OUT}/margen-film.webm`);

const ff = (args) => {
  const result = spawnSync(ffmpeg.path, args, { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`ffmpeg failed: ${args.join(' ')}`);
};

ff([
  '-y',
  '-ss', '1.4',
  '-i', rawPath,
  '-t', '9.6',
  '-c:v', 'libx264',
  '-preset', 'slow',
  '-crf', '25',
  '-pix_fmt', 'yuv420p',
  '-movflags', '+faststart',
  '-an',
  `${OUT}/margen-film.mp4`,
]);

ff(['-y', '-ss', '8.2', '-i', rawPath, '-frames:v', '1', '-q:v', '3', `${OUT}/poster-a.jpg`]);
ff(['-y', '-ss', '10.9', '-i', rawPath, '-frames:v', '1', '-q:v', '3', `${OUT}/poster-b.jpg`]);

for (const file of ['margen-film.mp4', 'margen-film.webm', 'margen-film.jpg']) {
  const info = await stat(`${OUT}/${file}`);
  console.log(`${file}: ${(info.size / 1024).toFixed(0)} kB`);
}
