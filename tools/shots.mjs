// Entry screenshot capture for Angka Nusantara v2 (test tooling only, not
// part of the entry). Serves rebuild-v2/app/ on localhost:8124, then takes
// the four entry screenshots into rebuild-v2/screenshots/:
//   1-home.png     cover — home dashboard, 1280x800
//   2-detail.png   indicator detail (kemiskinan), 1280x800
//   3-compare.png  compare page, 1280x800
//   4-phone.png    home on a phone, 390x844
// Usage: node tools/shots.mjs  (starts and stops its own server)
import { spawn } from 'node:child_process';
import { chromium } from '/home/hatch/workspace/makefun-stats-site-20261126/shot/node_modules/playwright-core/index.mjs';

const EXE = '/home/hatch/.cache/ms-playwright/chromium-1187/chrome-linux/chrome';
const BASE = 'http://localhost:8124/index.html';
const OUT = '/home/hatch/workspace/makefun-stats-site-20261126/rebuild-v2/screenshots/';

const server = spawn('node', ['tools/serve.mjs', '8124'], {
  cwd: '/home/hatch/workspace/makefun-stats-site-20261126/rebuild-v2',
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 800));

const browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });

async function capture(url, file, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: OUT + file });
  console.log(file, 'errors=', JSON.stringify(errors));
  await page.close();
}

await capture(BASE + '#/', '1-home.png', 1280, 800);
await capture(BASE + '#/indikator/kemiskinan', '2-detail.png', 1280, 800);
await capture(BASE + '#/bandingkan', '3-compare.png', 1280, 800);
await capture(BASE + '#/', '4-phone.png', 390, 844);

await browser.close();
server.kill();
console.log('done');
