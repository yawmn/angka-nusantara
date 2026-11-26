// Angka Nusantara v2 — hash router + views.
// One-way data flow: data.js -> render functions -> #content. No network calls, no API.
// Every control below is wired to a real behaviour and tested live (see BUILD-NOTES §11).

import { SITE, CATEGORIES, INDICATORS, RELEASES, PROVINCES, categoryOf, indicatorOf, indicatorsIn, fmt } from './data.js';
import { lineChart, barChart, sparkline, indonesiaMap } from './charts.js';

const content = document.getElementById('content');
const menuButton = document.querySelector('.menu-button');
const siteMenu = document.getElementById('site-menu');

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// The big number already carries its unit symbol for percent indicators
// (latest.display is "5,11%", not "5,11"), while the unit string also
// starts with "%" ("% per tahun"). Printing both would read "5,11% %
// per tahun", so drop the leading "%" from the unit in that case only.
function displayUnit(ind) {
  const u = ind.unit;
  return ind.latest.display.trimEnd().endsWith('%') && u.startsWith('%')
    ? u.slice(1).trimStart()
    : u;
}

function catStyle(cat) {
  return ` style="--cat: ${cat.color}"`;
}

function sourceLine(ind) {
  return `<p class="source-line">Sumber: ${esc(ind.source)} <br>Angka terakhir: ${esc(ind.latest.display)} (${ind.latest.year}). ${esc(SITE.mixedYears)}</p>`;
}

function indicatorCard(ind) {
  const cat = categoryOf(ind.category);
  return `<li class="card"${catStyle(cat)}>
    <h3><a href="#/indikator/${ind.id}">${esc(ind.name)}</a></h3>
    <p class="num">${esc(ind.latest.display)} <span class="unit">${esc(displayUnit(ind))} · ${ind.latest.year}</span></p>
    <p>${esc(ind.question)}</p>
  </li>`;
}

// ---------- Navigation: popover menu only on narrow widths (guide: navbar) ----------
// Wide layout (>=768px): the menu is an inline row, so the popover attribute is
// removed — a popover element is hidden by the browser unless it is open.
// Narrow layout: the attribute stays, and the Menu button toggles it natively.
const wideQuery = window.matchMedia('(min-width: 768px)');
function syncMenuLayout() {
  if (wideQuery.matches) {
    siteMenu.removeAttribute('popover');
  } else if (!siteMenu.hasAttribute('popover')) {
    siteMenu.setAttribute('popover', 'auto');
  }
}
wideQuery.addEventListener('change', syncMenuLayout);
syncMenuLayout();

function setCurrentNav(route) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const key = a.getAttribute('data-nav');
    if (key === route) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

// ---------- Views ----------

function renderHome() {
  const growth = indicatorOf('pertumbuhan-ekonomi');
  const poverty = indicatorOf('kemiskinan');
  const ipm = indicatorOf('ipm');
  const pop = indicatorOf('jumlah-penduduk');
  const headlines = [growth, poverty, ipm, pop]
    .map(
      (ind) =>
        `<a href="#/indikator/${ind.id}"><span class="num">${esc(ind.latest.display)}</span><span class="lbl">${esc(ind.name)} · ${ind.latest.year}</span></a>`,
    )
    .join('');
  const sections = CATEGORIES.map((cat) => {
    const items = indicatorsIn(cat.id)
      .map((ind) => {
        return `<article class="spread"${catStyle(cat)}>
        <div>
          <h3 class="q"><a href="#/indikator/${ind.id}">${esc(ind.question)}</a></h3>
          <p class="num">${esc(ind.latest.display)} <small>${esc(displayUnit(ind))} · ${ind.latest.year}</small></p>
          <p>${esc(ind.headline)}</p>
          <p><span class="change-chip">${esc(ind.change.display)} · ${esc(ind.change.direction)}</span></p>
        </div>
        <div>${lineChart(ind.series, { color: cat.color, unit: ind.unit, ariaLabel: `Tren ${ind.name}` })}</div>
      </article>`;
      })
      .join('');
    return `<section aria-labelledby="cat-${cat.id}">
      <div class="section-head"${catStyle(cat)}>
        <h2 id="cat-${cat.id}">${esc(cat.name)}</h2>
        <a href="#/kategori/${cat.id}">Lihat semua &rarr;</a>
      </div>
      <p class="lede">${esc(cat.desc)}</p>
      ${items}
    </section>`;
  }).join('');
  const releases = RELEASES.slice(0, 5)
    .map(
      (r) =>
        `<li><span class="date">${esc(r.date)}</span><div><a href="#/indikator/${r.indicator}">${esc(r.title)}</a><p>${esc(r.detail)}</p></div></li>`,
    )
    .join('');
  content.innerHTML = `
  <section class="hero" aria-labelledby="hero-q">
    <p class="kicker">Cerita utama · Ekonomi</p>
    <div class="hero-grid">
      <div>
        <h1 class="question" id="hero-q">${esc(growth.question)}</h1>
        <p class="big-number">${esc(growth.latest.display)} <small>${esc(displayUnit(growth))} · ${growth.latest.year}</small></p>
        <p><span class="change-chip">${esc(growth.change.display)} dari ${esc(growth.previous.display)} (2024)</span></p>
        <p class="lede">${esc(growth.headline)} ${esc(growth.lede)}</p>
        <p><a href="#/indikator/pertumbuhan-ekonomi">Baca cerita lengkapnya &rarr;</a></p>
      </div>
      <figure class="spark-wrap">
        ${sparkline(growth.series, { color: '#8a3324' })}
        <figcaption>Tren pertumbuhan ekonomi 2020–2025. Terendah −2,07% pada 2020, tertinggi 5,31% pada 2022.</figcaption>
      </figure>
    </div>
    <div class="headline-strip" role="list" aria-label="Empat angka utama">${headlines}</div>
  </section>
  ${sections}
  <hr class="rule-strong">
  <section aria-labelledby="rilis-h">
    <h2 id="rilis-h">Rilis terbaru BPS</h2>
    <ul class="release-list">${releases}</ul>
  </section>
  <p class="source-line">Seluruh angka berasal dari BPS. ${esc(SITE.mixedYears)}</p>`;
  document.title = `${SITE.name} — Statistik Indonesia (BPS)`;
  setCurrentNav('home');
}

function renderBrowse() {
  const options = CATEGORIES.map(
    (c) => `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="false"${catStyle(c)}>${esc(c.name)}</button>`,
  ).join('');
  content.innerHTML = `
  <p class="kicker">Jelajah</p>
  <h1 id="browse-h">Sepuluh indikator, empat kategori</h1>
  <p class="lede">Cari berdasarkan nama atau pertanyaan, saring per kategori, atau urutkan berdasarkan nilai terbaru.</p>
  <div class="toolbar">
    <div class="field field-search">
      <label for="q">Cari indikator</label>
      <input type="search" id="q" placeholder="Misalnya: kemiskinan, inflasi, penduduk" autocomplete="off">
    </div>
    <div class="field field-sort">
      <label for="sort">Urutkan</label>
      <select id="sort">
        <option value="name">Nama A–Z</option>
        <option value="value-desc">Nilai terbaru (besar–kecil)</option>
        <option value="year-desc">Tahun terbaru</option>
      </select>
    </div>
  </div>
  <div class="chips" role="group" aria-label="Saring berdasarkan kategori">
    <button type="button" class="chip" data-cat="all" aria-pressed="true">Semua</button>
    ${options}
  </div>
  <ul class="card-grid" id="results" aria-live="polite"></ul>
  <div class="empty-state" id="empty" hidden>
    <p><strong>Tidak ada indikator yang cocok.</strong></p>
    <p>Coba kata kunci lain, atau pilih kategori “Semua”.</p>
  </div>
  <p class="source-line">Seluruh angka berasal dari BPS. ${esc(SITE.mixedYears)}</p>`;
  document.title = `Jelajah — ${SITE.name}`;
  setCurrentNav('jelajah');

  const q = document.getElementById('q');
  const sort = document.getElementById('sort');
  const results = document.getElementById('results');
  const empty = document.getElementById('empty');
  let activeCat = 'all';

  function apply() {
    const needle = q.value.trim().toLowerCase();
    let list = INDICATORS.filter((ind) => {
      const inCat = activeCat === 'all' || ind.category === activeCat;
      const inText =
        !needle ||
        ind.name.toLowerCase().includes(needle) ||
        ind.question.toLowerCase().includes(needle) ||
        (ind.keywords || '').toLowerCase().includes(needle) ||
        categoryOf(ind.category).name.toLowerCase().includes(needle);
      return inCat && inText;
    });
    if (sort.value === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'id'));
    if (sort.value === 'value-desc') list.sort((a, b) => b.latest.value - a.latest.value);
    if (sort.value === 'year-desc')
      list.sort((a, b) => b.latest.year - a.latest.year || a.name.localeCompare(b.name, 'id'));
    results.innerHTML = list.map(indicatorCard).join('');
    empty.hidden = list.length > 0;
  }
  q.addEventListener('input', apply);
  sort.addEventListener('change', apply);
  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', 'false'));
      chip.setAttribute('aria-pressed', 'true');
      activeCat = chip.getAttribute('data-cat');
      apply();
    });
  });
  apply();
}

function renderCategory(id) {
  const cat = categoryOf(id);
  if (!cat) return renderNotFound();
  const items = indicatorsIn(id)
    .map(
      (ind) =>
        `<article class="spread"${catStyle(cat)}>
        <div>
          <h3 class="q"><a href="#/indikator/${ind.id}">${esc(ind.question)}</a></h3>
          <p class="num">${esc(ind.latest.display)} <small>${esc(displayUnit(ind))} · ${ind.latest.year}</small></p>
          <p>${esc(ind.headline)}</p>
          <p><span class="change-chip">${esc(ind.change.display)} · ${esc(ind.change.direction)}</span></p>
        </div>
        <div>${lineChart(ind.series, { color: cat.color, unit: ind.unit, ariaLabel: `Tren ${ind.name}` })}</div>
      </article>`,
    )
    .join('');
  content.innerHTML = `
  <p class="kicker">${esc(cat.kicker)}</p>
  <h1 id="cat-h">${esc(cat.name)}</h1>
  <p class="lede">${esc(cat.desc)}</p>
  ${items}
  <p class="source-line">Seluruh angka berasal dari BPS. ${esc(SITE.mixedYears)}</p>`;
  document.title = `${cat.name} — ${SITE.name}`;
  setCurrentNav('jelajah');
}

function factsTable(ind) {
  const rows = ind.facts
    .map(
      (f) =>
        `<tr><th scope="row">${esc(f.k)}</th><td data-label="Nilai">${esc(f.v)}</td></tr>`,
    )
    .join('');
  return `<div class="table-wrapper" tabindex="0" role="region" aria-labelledby="fakta-cap">
    <table>
      <caption id="fakta-cap">Fakta kunci — ${esc(ind.name)}</caption>
      <thead><tr><th scope="col">Fakta</th><th scope="col">Nilai</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

function renderDetail(id) {
  const ind = indicatorOf(id);
  if (!ind) return renderNotFound();
  const cat = categoryOf(ind.category);
  const mapBlock = ind.map
    ? `<section class="chart-block" aria-labelledby="peta-h">
      <h3 id="peta-h">Di mana angkanya tinggal</h3>
      <p class="hint">Peta skematis Indonesia. Angka rinci per provinsi ada pada tabel di bawah grafik.</p>
      <div class="chart-box">${indonesiaMap({ color: cat.color })}</div>
    </section>
    <section class="chart-block" aria-labelledby="prov-h">
      <h3 id="prov-h">Sepuluh provinsi terbesar, 2024</h3>
      <div class="table-wrapper" tabindex="0" role="region" aria-labelledby="prov-cap">
        <table>
          <caption id="prov-cap">Penduduk menurut provinsi, 2024 (juta jiwa)</caption>
          <thead><tr><th scope="col">Provinsi</th><th scope="col">Penduduk</th><th scope="col">Pangsa</th></tr></thead>
          <tbody>${PROVINCES.map(
            (p) =>
              `<tr><th scope="row">${esc(p.name)}</th><td data-label="Penduduk">${esc(fmt(p.pop))} juta</td><td data-label="Pangsa">${esc(fmt(p.share))}%</td></tr>`,
          ).join('')}</tbody>
        </table>
      </div>
      <p class="source-line">Sumber: BPS, tabel jumlah penduduk menurut provinsi 2024. Pangsa = penduduk provinsi dibagi total nasional 2024 (281,6 juta jiwa).</p>
    </section>`
    : '';
  content.innerHTML = `
  <article class="detail-head"${catStyle(cat)}>
    <p class="kicker">${esc(cat.name)} · ${esc(ind.unit)}</p>
    <h1 id="detail-h">${esc(ind.question)}</h1>
    <p class="num">${esc(ind.latest.display)} <small>${esc(displayUnit(ind))} · ${ind.latest.year}</small></p>
    <p><span class="change-chip">${esc(ind.change.display)} · ${esc(ind.change.direction)} dari ${esc(ind.previous.display)} (${ind.previous.year})</span></p>
    <p class="lede">${esc(ind.headline)} ${esc(ind.lede)}</p>
  </article>
  <section class="chart-block" aria-labelledby="tren-h">
    <h3 id="tren-h">Tren: ${esc(ind.seriesNote)}</h3>
    <div class="chart-toggle" role="group" aria-label="Pilih jenis grafik">
      <button type="button" class="toggle-btn" id="btn-line" aria-pressed="true">Tren (garis)</button>
      <button type="button" class="toggle-btn" id="btn-bar" aria-pressed="false">Perbandingan (batang)</button>
    </div>
    <div class="chart-box" id="chart-box"></div>
    <p class="hint" id="chart-hint"></p>
  </section>
  ${mapBlock}
  <section class="chart-block" aria-labelledby="fakta-h">
    <h3 id="fakta-h">Fakta kunci</h3>
    ${factsTable(ind)}
  </section>
  <section aria-labelledby="baca-h">
    <h3 id="baca-h">Cara membaca angka ini</h3>
    <p>${esc(ind.read)}</p>
  </section>
  ${sourceLine(ind)}
  <p><a href="#/jelajah">&larr; Kembali ke Jelajah</a> &middot; <a href="#/bandingkan">Bandingkan dengan indikator lain &rarr;</a></p>`;
  document.title = `${ind.name} — ${SITE.name}`;
  setCurrentNav('jelajah');

  const box = document.getElementById('chart-box');
  const hint = document.getElementById('chart-hint');
  const btnLine = document.getElementById('btn-line');
  const btnBar = document.getElementById('btn-bar');
  function showLine() {
    box.innerHTML = lineChart(ind.series, { color: cat.color, unit: ind.unit, ariaLabel: `Tren ${ind.name}` });
    hint.textContent = ind.seriesNote;
    btnLine.setAttribute('aria-pressed', 'true');
    btnBar.setAttribute('aria-pressed', 'false');
  }
  function showBar() {
    box.innerHTML = barChart(ind.bars.items, { color: cat.color, unit: ind.bars.unit, ariaLabel: ind.bars.title });
    hint.textContent = `${ind.bars.title} (${ind.bars.unit}).`;
    btnBar.setAttribute('aria-pressed', 'true');
    btnLine.setAttribute('aria-pressed', 'false');
  }
  btnLine.addEventListener('click', showLine);
  btnBar.addEventListener('click', showBar);
  showLine();
}

function renderCompare() {
  const options = INDICATORS.map(
    (ind) => `<option value="${ind.id}">${esc(ind.name)} — ${esc(ind.latest.display)} (${ind.latest.year})</option>`,
  ).join('');
  content.innerHTML = `
  <p class="kicker">Bandingkan</p>
  <h1 id="banding-h">Dua indikator, berdampingan</h1>
  <p class="lede">Pilih dua indikator untuk melihat angka terbaru, tren, dan fakta kuncinya berdampingan. Angka dibandingkan apa adanya — satuannya berbeda, jadi bacalah satuannya.</p>
  <form class="compare-form" id="compare-form">
    <div class="field">
      <label for="sel-a">Indikator pertama</label>
      <select id="sel-a">${options}</select>
    </div>
    <button type="button" class="swap-btn" id="swap" aria-label="Tukar kedua indikator">⇄ Tukar</button>
    <div class="field">
      <label for="sel-b">Indikator kedua</label>
      <select id="sel-b">${options}</select>
    </div>
  </form>
  <div class="compare-grid" id="compare-out" aria-live="polite"></div>
  <p class="source-line">Seluruh angka berasal dari BPS. ${esc(SITE.mixedYears)}</p>`;
  document.title = `Bandingkan — ${SITE.name}`;
  setCurrentNav('bandingkan');

  const selA = document.getElementById('sel-a');
  const selB = document.getElementById('sel-b');
  const out = document.getElementById('compare-out');
  selA.value = 'pertumbuhan-ekonomi';
  selB.value = 'kemiskinan';
  function col(ind) {
    const cat = categoryOf(ind.category);
    return `<article class="compare-col card"${catStyle(cat)}>
      <h3><a href="#/indikator/${ind.id}">${esc(ind.name)}</a></h3>
      <p class="num">${esc(ind.latest.display)} <small>${esc(displayUnit(ind))} · ${ind.latest.year}</small></p>
      <p><span class="change-chip">${esc(ind.change.display)} · ${esc(ind.change.direction)}</span></p>
      <p>${esc(ind.headline)}</p>
      ${lineChart(ind.series, { color: cat.color, unit: ind.unit, ariaLabel: `Tren ${ind.name}` })}
      <p class="source-line">${esc(ind.source)}</p>
    </article>`;
  }
  function render() {
    out.innerHTML = col(indicatorOf(selA.value)) + col(indicatorOf(selB.value));
  }
  selA.addEventListener('change', render);
  selB.addEventListener('change', render);
  document.getElementById('swap').addEventListener('click', () => {
    const tmp = selA.value;
    selA.value = selB.value;
    selB.value = tmp;
    render();
  });
  document.getElementById('compare-form').addEventListener('submit', (e) => e.preventDefault());
  render();
}

function renderAbout() {
  content.innerHTML = `
  <p class="kicker">Tentang</p>
  <h1 id="tentang-h">Tentang Angka Nusantara</h1>
  <p class="lede">Angka Nusantara adalah majalah data kecil tentang Indonesia: sepuluh indikator yang paling sering dicari, masing-masing dengan pertanyaan, tren, perbandingan, dan sumbernya.</p>
  <h2>Dari mana angkanya?</h2>
  <p>Seluruh angka berasal dari Badan Pusat Statistik (BPS) — Berita Resmi Statistik, Statistik Indonesia, dan tabel resmi BPS. Setiap halaman indikator menyebut sumber dan tahunnya. Tidak ada angka yang dikarang, diperkirakan, atau disimulasikan di situs ini.</p>
  <h2>Mengapa tahunnya berbeda-beda?</h2>
  <p>${esc(SITE.mixedYears)} BPS merilis tiap indikator pada jadwalnya sendiri: PDB dan inflasi di awal tahun, kemiskinan pada Maret dan September, IPM pada November. Situs ini menampilkan angka terbaru yang sudah dirilis untuk tiap indikator, dan menuliskan tahunnya di samping setiap angka.</p>
  <h2>Bagaimana angka turunan dihitung?</h2>
  <p>Perubahan antar tahun dihitung sebagai selisih angka terbaru dikurangi angka sebelumnya (misalnya 5,11% − 5,03% = +0,08 poin). Pangsa provinsi dihitung sebagai penduduk provinsi dibagi total nasional 2024 (281,6 juta jiwa) dikali 100. Rumus dan angka masukannya dicatat di ledger data situs ini.</p>
  <h2>Apakah situs ini bekerja luring?</h2>
  <p>Ya. Semua berkas — halaman, gaya, data, dan grafik — dimuat dari perangkat Anda sendiri. Tidak ada permintaan jaringan saat situs dibuka.</p>
  <h2>Peta</h2>
  <p>Peta di situs ini adalah peta skematis, bukan peta batas resmi dan bukan skala. Ia menunjukkan letak relatif pulau-pulau; angka pastinya ada pada tabel provinsi.</p>
  <p class="source-line">Sumber data: Badan Pusat Statistik (BPS), bps.go.id. Edisi: ${esc(SITE.edition)}.</p>`;
  document.title = `Tentang — ${SITE.name}`;
  setCurrentNav('tentang');
}

function renderNotFound() {
  content.innerHTML = `
  <div class="not-found">
    <p class="num">404</p>
    <h1 id="nf-h">Halaman tidak ditemukan</h1>
    <p class="lede">Tautan yang Anda buka tidak mengarah ke halaman mana pun di situs ini.</p>
    <p><a href="#/">Kembali ke Beranda</a> &middot; <a href="#/jelajah">Jelajah indikator</a></p>
  </div>`;
  document.title = `Tidak ditemukan — ${SITE.name}`;
  setCurrentNav('');
}

// ---------- Router ----------

function route() {
  const hash = window.location.hash || '#/';
  const parts = hash.replace(/^#\//, '').split('/').filter(Boolean);
  const [page, param] = parts;
  if (!page) return renderHome();
  if (page === 'jelajah') return renderBrowse();
  if (page === 'kategori') return renderCategory(param);
  if (page === 'indikator') return renderDetail(param);
  if (page === 'bandingkan') return renderCompare();
  if (page === 'tentang') return renderAbout();
  return renderNotFound();
}

window.addEventListener('hashchange', () => {
  route();
  window.scrollTo(0, 0);
  const h = content.querySelector('h1');
  if (h) h.setAttribute('tabindex', '-1');
});

route();
