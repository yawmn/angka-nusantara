// v2 verification: screenshots + console + responsive + per-control live tests.
// Test tooling only (not part of the entry). Writes evidence/ + screenshots/.
// Usage: node tools/verify.mjs [shots|tests|all]
import { chromium } from '/home/hatch/workspace/makefun-stats-site-20261126/shot/node_modules/playwright-core/index.mjs';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const APP = join(ROOT, 'app');
const SHOTS = join(ROOT, 'screenshots');
const EVID = join(ROOT, 'evidence');
mkdirSync(SHOTS, { recursive: true });
mkdirSync(EVID, { recursive: true });

const EXE = '/home/hatch/.cache/ms-playwright/chromium-1187/chrome-linux/chrome';
const BASE = 'http://localhost:8124/index.html';
const mode = process.argv[2] || 'all';

const server = spawn('node', [join(ROOT, 'tools/serve.mjs'), '8124'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));

const browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });
const results = { console: {}, controls: [], responsive: [], touch: [] };

async function newPage(width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  const warnings = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
    if (m.type() === 'warning') warnings.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (r) => errors.push(`request failed: ${r.url()}`));
  return { page, errors, warnings };
}

function recordControl(name, where, should, viewport, steps, observed, pass) {
  results.controls.push({ control: name, where, should, viewport, steps, observed, result: pass ? 'PASS' : 'FAIL' });
  console.log(`${pass ? 'PASS' : 'FAIL'} | ${name} | ${viewport} | ${observed}`);
}

// ---------- Screenshots (entry deliverables) ----------
if (mode === 'all' || mode === 'shots') {
  const { page, errors } = await newPage(1280, 800);
  await page.goto(BASE + '#/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(SHOTS, '1-home.png') });
  await page.goto(BASE + '#/indikator/kemiskinan', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(SHOTS, '2-detail.png') });
  await page.goto(BASE + '#/bandingkan', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(SHOTS, '3-compare.png') });
  console.log('desktop shots errors=', JSON.stringify(errors));
  await page.close();

  const mob = await newPage(390, 844);
  await mob.page.goto(BASE + '#/', { waitUntil: 'networkidle' });
  await mob.page.waitForTimeout(400);
  await mob.page.screenshot({ path: join(SHOTS, '4-phone.png') });
  console.log('phone shot errors=', JSON.stringify(mob.errors));
  await mob.page.close();
}

// ---------- Console across all routes + responsive widths ----------
if (mode === 'all' || mode === 'tests') {
  const routes = ['#/', '#/jelajah', '#/kategori/ekonomi', '#/indikator/kemiskinan', '#/indikator/jumlah-penduduk', '#/bandingkan', '#/tentang', '#/tidak-ada'];
  for (const route of routes) {
    const { page, errors, warnings } = await newPage(1280, 800);
    await page.goto(BASE + route, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const h1 = await page.evaluate(() => document.querySelector('h1')?.textContent?.trim() || '(no h1)');
    results.console[route] = { errors, warnings, h1 };
    console.log(`console ${route}: errors=${errors.length} warnings=${warnings.length} h1="${h1}"`);
    await page.close();
  }

  for (const w of [320, 768, 1024, 1920]) {
    const { page, errors } = await newPage(w, 800);
    await page.goto(BASE + '#/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      hScroll: document.documentElement.scrollWidth > window.innerWidth,
    }));
    await page.screenshot({ path: join(EVID, `home-${w}.png`) });
    await page.goto(BASE + '#/indikator/kemiskinan', { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    const overflow2 = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      hScroll: document.documentElement.scrollWidth > window.innerWidth,
    }));
    await page.screenshot({ path: join(EVID, `detail-${w}.png`) });
    results.responsive.push({ width: w, home: overflow, detail: overflow2, errors });
    console.log(`responsive ${w}: home hScroll=${overflow.hScroll} detail hScroll=${overflow2.hScroll} errors=${errors.length}`);
    await page.close();
  }

  // ---------- Per-control live tests (desktop 1280x800) ----------
  const d = await newPage(1280, 800);
  const page = d.page;
  await page.goto(BASE + '#/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);

  // 1. Skip link
  await page.keyboard.press('Tab');
  await page.waitForTimeout(400); // let the 150ms slide-in transition finish
  const skipVisible = await page.evaluate(() => {
    const el = document.querySelector('.skip-link');
    const r = el.getBoundingClientRect();
    return r.top >= 0 && r.height > 0;
  });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  const focusMain = await page.evaluate(() => document.activeElement?.id === 'content');
  recordControl('Skip link', 'header, all pages', 'focus moves to #content', '1280x800', 'Tab, Enter', `visible on focus=${skipVisible}, focus on #content=${focusMain}`, skipVisible && focusMain);

  // 2. Nav links
  for (const [label, hash, h1part] of [
    ['Jelajah', '#/jelajah', 'Sepuluh indikator'],
    ['Bandingkan', '#/bandingkan', 'Dua indikator'],
    ['Tentang', '#/tentang', 'Tentang Angka Nusantara'],
    ['Beranda', '#/', 'Seberapa cepat'],
  ]) {
    await page.click(`a[data-nav="${label === 'Beranda' ? 'home' : label === 'Jelajah' ? 'jelajah' : label === 'Bandingkan' ? 'bandingkan' : 'tentang'}"]`);
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      hash: window.location.hash,
      h1: document.querySelector('h1')?.textContent?.trim(),
      current: document.querySelector('[aria-current="page"]')?.textContent?.trim(),
    }));
    recordControl(`Nav: ${label}`, 'masthead', `goes to ${hash}`, '1280x800', `click nav ${label}`, `hash=${state.hash} h1="${state.h1}" aria-current="${state.current}"`, state.hash === hash && state.h1.includes(h1part));
  }

  // 3. Home release link
  await page.goto(BASE + '#/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await page.click('.release-list a');
  await page.waitForTimeout(300);
  const rel = await page.evaluate(() => ({ hash: window.location.hash, h1: document.querySelector('h1')?.textContent?.trim() }));
  recordControl('Release link', 'home releases', 'opens the indicator detail', '1280x800', 'click first release link', `hash=${rel.hash} h1="${rel.h1}"`, rel.hash.startsWith('#/indikator/'));

  // 4. Home headline strip link
  await page.goto(BASE + '#/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await page.click('.headline-strip a >> nth=1');
  await page.waitForTimeout(300);
  const hl = await page.evaluate(() => window.location.hash);
  recordControl('Headline strip link', 'home', 'opens the indicator detail', '1280x800', 'click 2nd headline', `hash=${hl}`, hl.startsWith('#/indikator/'));

  // 5-8. Browse: search, sort, chips, empty state
  await page.goto(BASE + '#/jelajah', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await page.fill('#q', 'kemiskinan');
  await page.waitForTimeout(200);
  let n = await page.evaluate(() => document.querySelectorAll('#results .card').length);
  recordControl('Search "kemiskinan"', 'jelajah', 'shows 1 matching card', '1280x800', 'type kemiskinan', `${n} card(s)`, n === 1);
  await page.fill('#q', 'zzz-tidak-ada');
  await page.waitForTimeout(200);
  const emptyShown = await page.evaluate(() => !document.getElementById('empty').hidden);
  recordControl('Search no match', 'jelajah', 'shows empty state', '1280x800', 'type zzz-tidak-ada', `empty visible=${emptyShown}`, emptyShown);
  await page.fill('#q', '');
  await page.waitForTimeout(200);
  await page.selectOption('#sort', 'value-desc');
  await page.waitForTimeout(200);
  const firstCard = await page.evaluate(() => document.querySelector('#results .card h3 a')?.textContent?.trim());
  recordControl('Sort value-desc', 'jelajah', 'first card = Kepadatan Penduduk (16.165)', '1280x800', 'select value-desc', `first="${firstCard}"`, firstCard === 'Kepadatan Penduduk');
  await page.click('.chip[data-cat="sosial"]');
  await page.waitForTimeout(200);
  n = await page.evaluate(() => document.querySelectorAll('#results .card').length);
  recordControl('Chip Sosial', 'jelajah', 'shows 2 cards', '1280x800', 'click chip Sosial', `${n} card(s)`, n === 2);
  await page.click('.chip[data-cat="all"]');
  await page.waitForTimeout(200);
  n = await page.evaluate(() => document.querySelectorAll('#results .card').length);
  recordControl('Chip Semua', 'jelajah', 'shows 10 cards', '1280x800', 'click chip Semua', `${n} card(s)`, n === 10);

  // 9. Category "Lihat semua" link
  await page.goto(BASE + '#/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await page.click('.section-head a >> nth=0');
  await page.waitForTimeout(300);
  const catState = await page.evaluate(() => ({
    hash: window.location.hash,
    spreads: document.querySelectorAll('.spread').length,
  }));
  recordControl('Section "Lihat semua"', 'home Ekonomi', 'opens category page with 3 spreads', '1280x800', 'click first Lihat semua', `hash=${catState.hash} spreads=${catState.spreads}`, catState.hash === '#/kategori/ekonomi' && catState.spreads === 3);

  // 10-11. Detail chart toggle
  await page.goto(BASE + '#/indikator/kemiskinan', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const hasLine = await page.evaluate(() => !!document.querySelector('#chart-box svg path[stroke]'));
  await page.click('#btn-bar');
  await page.waitForTimeout(200);
  const barInfo = await page.evaluate(() => ({
    rects: document.querySelectorAll('#chart-box svg rect').length,
    pressed: document.getElementById('btn-bar').getAttribute('aria-pressed'),
  }));
  recordControl('Chart toggle → batang', 'detail kemiskinan', 'shows bar chart, aria-pressed=true', '1280x800', 'click Perbandingan (batang)', `rects=${barInfo.rects} pressed=${barInfo.pressed}`, hasLine && barInfo.rects >= 3 && barInfo.pressed === 'true');
  await page.click('#btn-line');
  await page.waitForTimeout(200);
  const lineBack = await page.evaluate(() => ({
    path: !!document.querySelector('#chart-box svg path'),
    pressed: document.getElementById('btn-line').getAttribute('aria-pressed'),
  }));
  recordControl('Chart toggle → garis', 'detail kemiskinan', 'shows line chart again', '1280x800', 'click Tren (garis)', `path=${lineBack.path} pressed=${lineBack.pressed}`, lineBack.path && lineBack.pressed === 'true');

  // 12. Detail back link
  await page.click('a[href="#/jelajah"]');
  await page.waitForTimeout(300);
  const backHash = await page.evaluate(() => window.location.hash);
  recordControl('Detail back link', 'detail', 'returns to Jelajah', '1280x800', 'click Kembali ke Jelajah', `hash=${backHash}`, backHash === '#/jelajah');

  // 13-14. Compare selects + swap
  await page.goto(BASE + '#/bandingkan', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await page.selectOption('#sel-b', 'ipm');
  await page.waitForTimeout(200);
  let cmp = await page.evaluate(() => document.querySelector('#compare-out').textContent.includes('Indeks Pembangunan Manusia'));
  recordControl('Compare select B', 'bandingkan', 'second column becomes IPM', '1280x800', 'select IPM in B', `IPM shown=${cmp}`, cmp);
  await page.click('#swap');
  await page.waitForTimeout(200);
  const order = await page.evaluate(() => [...document.querySelectorAll('#compare-out .compare-col h3 a')].map((a) => a.textContent.trim()));
  recordControl('Compare swap', 'bandingkan', 'columns swap order', '1280x800', 'click Tukar', `order=${order.join(' | ')}`, order[0] === 'Indeks Pembangunan Manusia' && order[1] === 'Pertumbuhan Ekonomi');
  const selAVal = await page.evaluate(() => document.getElementById('sel-a').value);
  recordControl('Compare swap selects', 'bandingkan', 'select values swap too', '1280x800', 'click Tukar (same step)', `sel-a=${selAVal}`, selAVal === 'ipm');

  // 15. Bad hash → 404
  await page.goto(BASE + '#/tidak-ada', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const nf = await page.evaluate(() => document.querySelector('h1')?.textContent?.trim());
  recordControl('Bad hash', 'router', 'shows 404 page, not blank', '1280x800', 'goto #/tidak-ada', `h1="${nf}"`, nf === 'Halaman tidak ditemukan');

  // 16. Touch targets (desktop measurement of min sizes)
  await page.goto(BASE + '#/jelajah', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const touch = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('.chip, .toggle-btn, .site-menu a, .menu-button, .swap-btn').forEach((el) => {
      if (getComputedStyle(el).display === 'none') return; // hidden controls (e.g. menu button on desktop) have no target
      const r = el.getBoundingClientRect();
      out.push({ el: el.className || el.tagName, h: Math.round(r.height) });
    });
    return out;
  });
  const minH = Math.min(...touch.map((t) => t.h));
  results.touch = touch;
  console.log(`touch targets: min height=${minH}px across ${touch.length} controls`);
  recordControl('Touch targets ≥44px', 'jelajah + nav', 'all interactive controls ≥44px tall', '1280x800', 'measure bounding boxes', `min=${minH}px n=${touch.length}`, minH >= 44);
  await page.close();

  // ---------- Mobile controls (390x844) ----------
  const m = await newPage(390, 844);
  const mp = m.page;
  await mp.goto(BASE + '#/', { waitUntil: 'networkidle' });
  await mp.waitForTimeout(300);
  const menuBtnVisible = await mp.evaluate(() => {
    const b = document.querySelector('.menu-button');
    return b && getComputedStyle(b).display !== 'none';
  });
  await mp.click('.menu-button');
  await mp.waitForTimeout(300);
  const menuOpen = await mp.evaluate(() => {
    const menu = document.getElementById('site-menu');
    return menu.matches(':popover-open') || getComputedStyle(menu).display !== 'none';
  });
  recordControl('Menu button (mobile)', 'masthead 390px', 'opens the nav popover', '390x844', 'click Menu', `button visible=${menuBtnVisible}, menu open=${menuOpen}`, menuBtnVisible && menuOpen);
  await mp.click('.site-menu a[data-nav="jelajah"]');
  await mp.waitForTimeout(300);
  const mHash = await mp.evaluate(() => window.location.hash);
  recordControl('Mobile nav link', 'popover menu 390px', 'navigates to Jelajah', '390x844', 'click Jelajah in menu', `hash=${mHash}`, mHash === '#/jelajah');
  // mobile search
  await mp.fill('#q', 'ipm');
  await mp.waitForTimeout(200);
  const mn = await mp.evaluate(() => document.querySelectorAll('#results .card').length);
  recordControl('Search (mobile)', 'jelajah 390px', 'shows 1 matching card', '390x844', 'type ipm', `${mn} card(s)`, mn === 1);
  // mobile compare swap
  await mp.goto(BASE + '#/bandingkan', { waitUntil: 'networkidle' });
  await mp.waitForTimeout(300);
  await mp.click('#swap');
  await mp.waitForTimeout(200);
  const mOrder = await mp.evaluate(() => [...document.querySelectorAll('#compare-out .compare-col h3 a')].map((a) => a.textContent.trim()));
  recordControl('Compare swap (mobile)', 'bandingkan 390px', 'columns swap order', '390x844', 'click Tukar', `order=${mOrder.join(' | ')}`, mOrder[0] === 'Tingkat Kemiskinan' && mOrder[1] === 'Pertumbuhan Ekonomi');
  console.log('mobile errors=', JSON.stringify(m.errors));
  results.console['mobile-390'] = { errors: m.errors, warnings: m.warnings };
  await mp.close();

  writeFileSync(join(EVID, 'control-record.json'), JSON.stringify(results, null, 2));
  const fails = results.controls.filter((c) => c.result === 'FAIL');
  console.log(`\nCONTROLS: ${results.controls.length - fails.length}/${results.controls.length} PASS`);
  if (fails.length) console.log('FAILS:', fails.map((f) => f.control).join(', '));
}

await browser.close();
server.kill();
console.log('verify done');
