// Angka Nusantara — router and views.
// A tiny hash router renders every page from the dataset in data.js.
// No network, no framework: the whole site is these files under app/.

import { SITE, CATEGORIES, INDICATORS, RELEASES, PROVINCES, categoryOf, indicatorOf, indicatorsIn, fmt } from './data.js';
import { lineChart, barChart, sparkline, indonesiaMap, mapLegend, MAP_SPOTS, JAVA_CLUSTER, num } from './charts.js';

const app = document.getElementById('app');
const navLinks = Array.from(document.querySelectorAll('[data-nav]'));

function esc(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function indicatorCard(ind) {
  const cat = categoryOf(ind.category);
  return `<article class="card indicator-card">
    <p class="card-kicker" style="--accent:${cat.accent}">${esc(cat.name)}</p>
    <h3><a href="#/indikator/${ind.id}">${esc(ind.name)}</a></h3>
    <p class="card-question">${esc(ind.question)}</p>
    <p class="card-value">${esc(ind.latest.display)} <span class="card-year">${ind.latest.year}</span></p>
    <div class="card-spark">${sparkline(ind.series, { color: cat.accent })}</div>
    <p class="card-meta">${esc(ind.unit)} · ${esc(ind.source.split(',')[0])}</p>
  </article>`;
}

// Build map markers: crowded spots (Java cluster, Papua pair) get numbers
// and a legend; the rest get a text label above their dot.
function buildMapMarkers(entries) {
  const markers = entries.map((e) => {
    const spot = MAP_SPOTS[e.name] || { x: 360, y: 160 };
    const crowded =
      JAVA_CLUSTER.includes(e.name) || e.name === 'Papua Tengah' || e.name === 'Papua Pegunungan';
    return { ...spot, name: e.name, size: e.size, ipm: e.ipm, text: e.text, crowded };
  });
  const numbered = markers.filter((m) => m.crowded).sort((a, b) => a.x - b.x);
  numbered.forEach((m, i) => {
    m.num = i + 1;
  });
  const legend = numbered.map((m) => ({ num: m.num, name: m.name }));
  markers.forEach((m) => {
    if (!m.crowded) m.label = m.name;
    delete m.crowded;
  });
  return { markers, legend };
}

function renderHome() {
  const kpis = [
    { id: 'pertumbuhan-ekonomi', note: 'PDB tumbuh' },
    { id: 'inflasi', note: 'Harga naik' },
    { id: 'jumlah-penduduk', note: 'Jiwa' },
    { id: 'kemiskinan', note: 'Penduduk miskin' },
    { id: 'pengangguran', note: 'Angkatan kerja' },
    { id: 'ipm', note: 'Skala 0–100' },
  ];
  const kpiCards = kpis
    .map(({ id, note }) => {
      const ind = indicatorOf(id);
      const cat = categoryOf(ind.category);
      const change = ind.latest.value - ind.previous.value;
      const arrow = change > 0 ? '▲' : change < 0 ? '▼' : '—';
      return `<article class="kpi">
        <p class="kpi-label">${esc(ind.name)}</p>
        <p class="kpi-value">${esc(ind.latest.display)}</p>
        <p class="kpi-note">${esc(note)} · ${ind.latest.year} · ${arrow} ${num(Math.abs(change))} dari ${esc(ind.previous.display)} (${ind.previous.year})</p>
        <div class="kpi-spark">${sparkline(ind.series, { color: cat.accent })}</div>
        <p><a class="kpi-link" href="#/indikator/${ind.id}">Lihat detail →</a></p>
      </article>`;
    })
    .join('');

  const growth = indicatorOf('pertumbuhan-ekonomi');
  const homeMap = buildMapMarkers(
    PROVINCES.slice(0, 6).map((p) => ({
      name: p.name,
      size: p.pop / 50,
      text: `${fmt(p.pop)} juta jiwa`,
    })),
  );
  const releases = RELEASES.slice(0, 5)
    .map(
      (r) =>
        `<li><span class="release-date">${esc(r.date)}</span><a href="#/indikator/${r.indicator}">${esc(r.title)}</a><span class="release-detail">${esc(r.detail)}</span></li>`,
    )
    .join('');

  app.innerHTML = `
  <section class="hero">
    <p class="hero-kicker">Statistik Indonesia · Data resmi ${esc(SITE.publisher)}</p>
    <h1>Indonesia,<br>dalam angka.</h1>
    <p class="hero-sub">Sepuluh indikator yang paling sering dicari — pertumbuhan, harga, penduduk, kemiskinan, pekerjaan, dan pembangunan manusia — lengkap dengan sumber dan tahunnya, tanpa satu pun angka karangan.</p>
    <form class="search" role="search" action="#/jelajah" method="get" onsubmit="return false;">
      <label for="home-search">Cari indikator</label>
      <input id="home-search" type="search" placeholder="Cari indikator, mis. inflasi…" autocomplete="off">
      <button type="button" id="home-search-go">Cari</button>
    </form>
    <p class="hero-meta">Diperbarui ${esc(SITE.updated)} · Semua angka dari BPS · Situs ini bekerja luring, tanpa internet</p>
  </section>

  <section aria-labelledby="kpi-title">
    <h2 id="kpi-title" class="section-title">Angka utama hari ini</h2>
    <p class="section-note">Tahun terbaru tiap indikator mengikuti jadwal rilis BPS — kemiskinan dan IPM sudah sampai 2026, sisanya 2025.</p>
    <div class="kpi-grid">${kpiCards}</div>
  </section>

  <section aria-labelledby="growth-title" class="panel">
    <h2 id="growth-title" class="section-title">Ekonomi: pulih, lalu stabil di atas 5%</h2>
    <p class="panel-text">Pertumbuhan ekonomi Indonesia, 2020–2025. Kontraksi pandemi 2020, pemulihan 2021–2022, lalu empat tahun berturut-turut di atas 5%.</p>
    ${lineChart(growth.series)}
    <p class="source-line">${esc(growth.source)}</p>
    <p><a class="button" href="#/indikator/pertumbuhan-ekonomi">Baca analisis pertumbuhan ekonomi →</a></p>
  </section>

  <section aria-labelledby="cat-title">
    <h2 id="cat-title" class="section-title">Jelajahi menurut kategori</h2>
    <div class="cat-grid">
      ${CATEGORIES.map((c) => `<a class="cat-card" href="#/kategori/${c.id}" style="--accent:${c.accent}">
        <h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p>
        <p class="cat-count">${indicatorsIn(c.id).length} indikator · ${esc(c.short)}</p></a>`).join('')}
    </div>
  </section>

  <section aria-labelledby="map-title" class="panel">
    <h2 id="map-title" class="section-title">Di mana penduduk Indonesia tinggal?</h2>
    <p class="panel-text">Enam provinsi terpadat, 2024. Tiga provinsi di Jawa menampung 46,2% penduduk — lingkaran membesar mengikuti jumlah penduduk. Angka di Jawa: ${mapLegend(homeMap.legend)}.</p>
    ${indonesiaMap(homeMap.markers)}
    <p class="source-line">Sumber: BPS, tabel penduduk menurut provinsi 2024. Peta skematis, bukan peta batas resmi.</p>
    <p><a class="button" href="#/indikator/jumlah-penduduk">Lihat halaman penduduk →</a></p>
  </section>

  <section aria-labelledby="rel-title">
    <h2 id="rel-title" class="section-title">Rilis terbaru BPS</h2>
    <ul class="releases">${releases}</ul>
    <p><a href="#/tentang">Bagaimana kami memeriksa setiap angka →</a></p>
  </section>`;

  const input = document.getElementById('home-search');
  const go = () => {
    const q = input.value.trim();
    location.hash = q ? `#/jelajah?q=${encodeURIComponent(q)}` : '#/jelajah';
  };
  document.getElementById('home-search-go').addEventListener('click', go);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') go();
  });
}

function indicatorListHTML(list, emptyText) {
  if (!list.length) return `<p class="empty">${esc(emptyText)}</p>`;
  return `<div class="card-grid">${list.map(indicatorCard).join('')}</div>`;
}

function renderBrowse(query) {
  const q = (query || '').trim().toLowerCase();
  const chips = CATEGORIES.map(
    (c) => `<a class="chip" href="#/kategori/${c.id}" style="--accent:${c.accent}">${esc(c.name)}</a>`,
  ).join('');
  const list = q
    ? INDICATORS.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.question.toLowerCase().includes(q) ||
          categoryOf(i.category).name.toLowerCase().includes(q),
      )
    : INDICATORS;
  app.innerHTML = `
  <section>
    <p class="breadcrumb"><a href="#/">Beranda</a> / Jelajahi</p>
    <h1>Jelajahi semua indikator</h1>
    <p class="lede">Sepuluh indikator, empat kategori. Setiap angka menyebut sumber dan tahunnya.</p>
    <form class="search" role="search" onsubmit="return false;">
      <label for="browse-search">Cari indikator</label>
      <input id="browse-search" type="search" value="${esc(query || '')}" placeholder="Cari indikator, mis. inflasi…" autocomplete="off">
      <button type="button" id="browse-search-go">Cari</button>
    </form>
    <p class="chips">${chips}</p>
    ${indicatorListHTML(list, 'Tidak ada indikator yang cocok dengan pencarian itu.')}
  </section>`;
  const input = document.getElementById('browse-search');
  const go = () => {
    location.hash = `#/jelajah?q=${encodeURIComponent(input.value.trim())}`;
  };
  document.getElementById('browse-search-go').addEventListener('click', go);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') go();
  });
  input.addEventListener('input', () => {
    const value = input.value.trim().toLowerCase();
    const filtered = INDICATORS.filter(
      (i) =>
        i.name.toLowerCase().includes(value) ||
        i.question.toLowerCase().includes(value) ||
        categoryOf(i.category).name.toLowerCase().includes(value),
    );
    const grid = app.querySelector('.card-grid, .empty');
    if (grid) grid.outerHTML = indicatorListHTML(filtered, 'Tidak ada indikator yang cocok dengan pencarian itu.');
  });
}

function renderCategory(categoryId) {
  const cat = categoryOf(categoryId);
  if (!cat) return renderNotFound();
  const list = indicatorsIn(categoryId);
  app.innerHTML = `
  <section>
    <p class="breadcrumb"><a href="#/">Beranda</a> / <a href="#/jelajah">Jelajahi</a> / ${esc(cat.name)}</p>
    <h1>${esc(cat.name)}</h1>
    <p class="lede">${esc(cat.desc)}</p>
    ${indicatorListHTML(list, 'Belum ada indikator di kategori ini.')}
    <p class="back-link"><a href="#/jelajah">← Semua kategori</a></p>
  </section>`;
}

function renderDetail(indicatorId) {
  const ind = indicatorOf(indicatorId);
  if (!ind) return renderNotFound();
  const cat = categoryOf(ind.category);
  const idx = INDICATORS.findIndex((i) => i.id === ind.id);
  const prev = INDICATORS[(idx - 1 + INDICATORS.length) % INDICATORS.length];
  const next = INDICATORS[(idx + 1) % INDICATORS.length];
  const change = ind.latest.value - ind.previous.value;
  const changeText =
    ind.changeNote ||
    (ind.id === 'jumlah-penduduk' || ind.id === 'pdb-per-kapita'
      ? `naik ${num(Math.abs(change))} dari ${esc(ind.previous.display)} (${ind.previous.year})`
      : change > 0
        ? `naik ${num(Math.abs(change))} poin dari ${esc(ind.previous.display)} (${ind.previous.year})`
        : change < 0
          ? `turun ${num(Math.abs(change))} poin dari ${esc(ind.previous.display)} (${ind.previous.year})`
          : `sama dengan ${esc(ind.previous.display)} (${ind.previous.year})`);

  let mapBlock = '';
  if (ind.map) {
    let entries = [];
    let mapNote = '';
    if (ind.id === 'ipm') {
      const ipmByProvince = {
        'DKI Jakarta': 84.15,
        'DI Yogyakarta': 81.62,
        'Kep. Riau': 79.89,
        'Kalimantan Timur': 78.79,
        Bali: 78.63,
        'Papua Tengah': 60.25,
        'Papua Pegunungan': 54.43,
      };
      entries = Object.entries(ipmByProvince).map(([name, v]) => ({
        name,
        ipm: v,
        size: 0.5,
        text: `IPM ${num(v)}`,
      }));
      mapNote = 'IPM provinsi 2024, BPS. Warna gelap = IPM lebih tinggi; merah = terendah.';
    } else {
      entries = PROVINCES.slice(0, 8).map((p) => ({
        name: p.name,
        size: p.pop / 50,
        text: `${fmt(p.pop)} juta jiwa (${fmt(p.share)}%)`,
      }));
      mapNote = 'Sumber: BPS, tabel penduduk menurut provinsi 2024.';
    }
    const built = buildMapMarkers(entries);
    const legendLine = built.legend.length
      ? `<p class="source-line">Nomor pada peta: ${mapLegend(built.legend)}.</p>`
      : '';
    mapBlock = `<section class="panel" aria-labelledby="map-title">
      <h2 id="map-title" class="section-title">Peta: ${ind.id === 'ipm' ? 'IPM menurut provinsi' : 'sebaran penduduk menurut provinsi'}</h2>
      <div class="map-svg">${indonesiaMap(built.markers)}</div>
      ${legendLine}
      <p class="source-line">${mapNote}</p>
    </section>`;
  }

  const barsPanel = `<section class="panel" aria-labelledby="bars-title">
      <h2 id="bars-title" class="section-title">${esc(ind.bars.title)}</h2>
      ${barChart(ind.bars.items, { color: cat.accent, rowHeight: 20, decimals: ind.id === 'kepadatan-penduduk' ? 0 : 2 })}
      <p class="source-line">${esc(ind.source)}</p>
    </section>`;

  // Top of the page, kept compact: big number + trend chart in one row,
  // then map + bar chart in the next row — all four visuals visible at once.
  const vizRow = mapBlock
    ? `<div class="detail-viz">${mapBlock}${barsPanel}</div>`
    : barsPanel;

  app.innerHTML = `
  <article class="detail-page">
    <p class="breadcrumb"><a href="#/">Beranda</a> / <a href="#/kategori/${cat.id}">${esc(cat.name)}</a> / ${esc(ind.name)}</p>
    <p class="detail-kicker" style="--accent:${cat.accent}">${esc(cat.name)}</p>
    <h1>${esc(ind.question)}</h1>
    <p class="lede">${esc(ind.headline)}</p>

    <div class="detail-top">
      <div class="big-number">
        <p class="big-value">${esc(ind.latest.display)}</p>
        <p class="big-label">${esc(ind.name)} · ${ind.latest.year} · ${esc(ind.unit)}</p>
        <p class="big-change">${changeText}</p>
      </div>

      <section class="panel" aria-labelledby="trend-title">
        <h2 id="trend-title" class="section-title">Tren: ${esc(ind.name)}</h2>
        ${lineChart(ind.series, { color: cat.accent, height: 130 })}
        <p class="source-line">${esc(ind.seriesNote)} ${esc(ind.source)}</p>
      </section>
    </div>

    ${vizRow}

    <section class="panel" aria-labelledby="facts-title">
      <h2 id="facts-title" class="section-title">Angka-angka penting</h2>
      <dl class="facts">
        ${ind.facts.map((f) => `<div><dt>${esc(f.k)}</dt><dd>${esc(f.v)}</dd></div>`).join('')}
      </dl>
    </section>

    <section aria-labelledby="read-title">
      <h2 id="read-title" class="section-title">Cara membaca angka ini</h2>
      <p class="body-text">${esc(ind.read)}</p>
      <p class="source-line">Sumber: ${esc(ind.source)}</p>
    </section>

    <nav class="prev-next" aria-label="Indikator lain">
      <a href="#/indikator/${prev.id}">← ${esc(prev.name)}</a>
      <a href="#/indikator/${next.id}">${esc(next.name)} →</a>
    </nav>
  </article>`;
}

function renderCompare() {
  const options = INDICATORS.map((i) => `<option value="${i.id}">${esc(i.name)} (${i.latest.year})</option>`).join('');
  const ipmBars = [
    { label: 'DKI Jakarta', value: 84.15 },
    { label: 'DI Yogyakarta', value: 81.62 },
    { label: 'Kep. Riau', value: 79.89 },
    { label: 'Kalimantan Timur', value: 78.79 },
    { label: 'Bali', value: 78.63 },
    { label: 'Papua Barat', value: 67.69 },
    { label: 'Papua Tengah', value: 60.25 },
    { label: 'Papua Pegunungan', value: 54.43 },
  ];
  app.innerHTML = `
  <section>
    <p class="breadcrumb"><a href="#/">Beranda</a> / Bandingkan</p>
    <h1>Bandingkan dua indikator</h1>
    <p class="lede">Pilih dua indikator dan lihat angka terbarunya berdampingan — lengkap dengan tren masing-masing.</p>
    <div class="compare-picks">
      <label>A <select id="pick-a">${options}</select></label>
      <label>B <select id="pick-b">${options}</select></label>
    </div>
    <div class="compare-grid" id="compare-grid"></div>

    <section class="panel" aria-labelledby="prov-title">
      <h2 id="prov-title" class="section-title">Provinsi terpadat, 2024</h2>
      <p class="panel-text">Klik tajuk kolom untuk mengurutkan.</p>
      <table class="data-table" id="prov-table">
        <thead><tr>
          <th><button type="button" data-sort="name">Provinsi</button></th>
          <th><button type="button" data-sort="pop">Penduduk (juta)</button></th>
          <th><button type="button" data-sort="share">Pangsa (%)</button></th>
        </tr></thead>
        <tbody></tbody>
      </table>
      <p class="source-line">Sumber: BPS, tabel penduduk menurut provinsi 2024.</p>
    </section>

    <section class="panel" aria-labelledby="ipm-title">
      <h2 id="ipm-title" class="section-title">Jurang IPM antarprovinsi, 2024</h2>
      <p class="panel-text">Delapan provinsi terpilih — dari DKI Jakarta (84,15) hingga Papua Pegunungan (54,43). Jaraknya hampir 30 poin.</p>
      ${barChart(ipmBars, { color: '#365314', highlightColor: '#c84b31' })}
      <p class="source-line">Sumber: BPS, IPM menurut provinsi 2024.</p>
    </section>
  </section>`;

  const pickA = document.getElementById('pick-a');
  const pickB = document.getElementById('pick-b');
  pickA.value = 'pertumbuhan-ekonomi';
  pickB.value = 'inflasi';

  const renderPair = () => {
    const a = indicatorOf(pickA.value);
    const b = indicatorOf(pickB.value);
    const card = (ind) => {
      const cat = categoryOf(ind.category);
      return `<article class="card compare-card">
        <p class="card-kicker" style="--accent:${cat.accent}">${esc(cat.name)}</p>
        <h3><a href="#/indikator/${ind.id}">${esc(ind.name)}</a></h3>
        <p class="card-value">${esc(ind.latest.display)} <span class="card-year">${ind.latest.year}</span></p>
        <p class="card-meta">${esc(ind.unit)}</p>
        <div class="compare-chart">${lineChart(ind.series, { color: cat.accent, height: 150 })}</div>
        <p class="card-question">${esc(ind.headline)}</p>
      </article>`;
    };
    document.getElementById('compare-grid').innerHTML = card(a) + card(b);
  };
  pickA.addEventListener('change', renderPair);
  pickB.addEventListener('change', renderPair);
  renderPair();

  const tbody = document.querySelector('#prov-table tbody');
  let sortKey = 'pop';
  let sortDir = -1;
  const renderTable = () => {
    const rows = [...PROVINCES].sort((x, y) => {
      if (sortKey === 'name') return sortDir * x.name.localeCompare(y.name, 'id');
      return sortDir * (x[sortKey] - y[sortKey]);
    });
    tbody.innerHTML = rows
      .map((p) => `<tr><td>${esc(p.name)}</td><td>${fmt(p.pop)}</td><td>${fmt(p.share)}</td></tr>`)
      .join('');
  };
  document.querySelectorAll('#prov-table button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.sort;
      if (sortKey === key) sortDir *= -1;
      else {
        sortKey = key;
        sortDir = key === 'name' ? 1 : -1;
      }
      renderTable();
    });
  });
  renderTable();
}

function renderAbout() {
  app.innerHTML = `
  <section>
    <p class="breadcrumb"><a href="#/">Beranda</a> / Tentang</p>
    <h1>Tentang Angka Nusantara</h1>
    <p class="lede">Situs ini menjawab satu pertanyaan sederhana: bagaimana keadaan Indonesia, menurut angka resminya sendiri?</p>

    <h2 class="section-title">Dari mana angkanya?</h2>
    <p class="body-text">Semua angka di situs ini berasal dari Badan Pusat Statistik (BPS) — Berita Resmi Statistik dan publikasi Statistik Indonesia. Setiap halaman indikator menyebut sumber dan tahunnya. Tidak ada angka yang kami karang, perkirakan sendiri, atau ambil dari media sosial.</p>

    <h2 class="section-title">Bagaimana kami memeriksa angka?</h2>
    <ul class="body-list">
      <li>Setiap angka dilacak ke rilis BPS: tanggal rilis, nilai, dan satuannya dicocokkan.</li>
      <li>Deret waktu hanya memuat tahun yang benar-benar dirilis BPS. Tahun yang tidak kami temukan rilisnya tidak kami isi — grafik melompati tahun itu, bukan mengarangnya.</li>
      <li>Angka terbaru selalu memakai rilis terbaru yang tersedia pada ${esc(SITE.updated)}.</li>
      <li>Peta di situs ini adalah peta skematis yang kami gambar sendiri — ia menunjukkan letak relatif pulau dan provinsi, bukan batas wilayah resmi.</li>
    </ul>

    <h2 class="section-title">Apa yang tidak dilakukan situs ini?</h2>
    <ul class="body-list">
      <li>Tidak mengambil data dari internet saat dibuka: seluruh isi sudah ada di dalam berkas situs ini, sehingga ia tetap bekerja luring.</li>
      <li>Tidak meniru tampilan, teks, atau merek situs statistik mana pun. Desain, tulisan, dan grafik di sini kami buat sendiri.</li>
      <li>Tidak memprediksi masa depan. Semua grafik menunjukkan masa lalu dan masa kini yang sudah dirilis.</li>
    </ul>

    <h2 class="section-title">Cara mengutip</h2>
    <p class="body-text">Contoh: “Tingkat kemiskinan Indonesia 8,07% pada Maret 2026 (BPS, Berita Resmi Statistik 5 Agustus 2026), dikutip dari Angka Nusantara, diakses ${esc(SITE.updated)}.” Selalu cantumkan BPS sebagai sumber aslinya.</p>

    <h2 class="section-title">Keterbatasan</h2>
    <p class="body-text">Situs ini memuat sepuluh indikator yang paling sering dicari, bukan seluruh statistik Indonesia. Untuk data lengkap — termasuk data kabupaten/kota, harga komoditas, dan survei — kunjungi publikasi resmi BPS. Angka dapat direvisi BPS pada rilis berikutnya; halaman ini diperbarui mengikuti rilis terbaru.</p>
    <p class="back-link"><a href="#/">← Kembali ke beranda</a></p>
  </section>`;
}

function renderNotFound() {
  app.innerHTML = `
  <section>
    <h1>Halaman tidak ditemukan</h1>
    <p class="lede">Alamat itu tidak ada di situs ini. Mungkin indikatornya belum kami tulis.</p>
    <p><a class="button" href="#/jelajah">Jelajahi semua indikator →</a></p>
  </section>`;
}

function route() {
  const hash = location.hash || '#/';
  const [path, queryString] = hash.slice(2).split('?');
  const parts = path.split('/').filter(Boolean);
  const query = new URLSearchParams(queryString || '');
  const navKey =
    parts[0] === 'indikator' || parts[0] === 'kategori' ? 'jelajah' : parts[0] || '';
  navLinks.forEach((a) => {
    const href = a.getAttribute('href') || '';
    a.classList.toggle('active', href === `#/${navKey}` || (parts.length === 0 && href === '#/'));
  });

  if (parts.length === 0) renderHome();
  else if (parts[0] === 'jelajah') renderBrowse(query.get('q') || '');
  else if (parts[0] === 'kategori') renderCategory(parts[1]);
  else if (parts[0] === 'indikator') renderDetail(parts[1]);
  else if (parts[0] === 'bandingkan') renderCompare();
  else if (parts[0] === 'tentang') renderAbout();
  else renderNotFound();

  const titles = {
    '': 'Angka Nusantara — Statistik Indonesia',
    jelajah: 'Jelajahi — Angka Nusantara',
    bandingkan: 'Bandingkan — Angka Nusantara',
    tentang: 'Tentang — Angka Nusantara',
  };
  document.title = titles[parts[0]] || 'Angka Nusantara — Statistik Indonesia';
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
