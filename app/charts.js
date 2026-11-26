// Angka Nusantara v2 — hand-drawn SVG charts, generated from the embedded data.
// No chart library. Every chart labels its values on the chart itself (screenshots
// cannot hover) and answers a named question set by the calling view.

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Indonesian decimal formatting for axis labels.
function num(v, decimals = 2) {
  return v.toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// Line chart for a time series. points: [{year, value, label?}].
// The x axis uses the year (fractional years allowed, e.g. 2024.5 = Sep 2024).
export function lineChart(points, opts = {}) {
  const w = opts.width || 760;
  const h = opts.height || 300;
  const padL = 56;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const color = opts.color || '#b3352b';
  const values = points.map((p) => p.value);
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const span = max - min;
  min -= span * 0.12;
  max += span * 0.12;
  const years = points.map((p) => p.year);
  const yMin = Math.min(...years);
  const yMax = Math.max(...years);
  const x = (yr) =>
    padL + ((yr - yMin) / Math.max(yMax - yMin, 0.001)) * (w - padL - padR);
  const y = (v) => padT + (1 - (v - min) / (max - min)) * (h - padT - padB);
  const gridVals = 4;
  let g = '';
  for (let i = 0; i <= gridVals; i++) {
    const v = min + ((max - min) * i) / gridVals;
    const yy = y(v);
    g += `<line x1="${padL}" y1="${yy.toFixed(1)}" x2="${w - padR}" y2="${yy.toFixed(1)}" stroke="#e5ded0" stroke-width="1"/>`;
    g += `<text x="${padL - 8}" y="${(yy + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#57534e">${esc(num(v, Math.abs(v) < 10 ? 2 : 0))}</text>`;
  }
  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.year).toFixed(1)},${y(p.value).toFixed(1)}`)
    .join(' ');
  let dots = '';
  points.forEach((p) => {
    const label = p.label || String(p.year).replace('.5', '');
    // Value labels sit above the point — unless the point is near the top of
    // the chart, where the label would collide with the top gridline label;
    // then the label goes below the point instead.
    const labelY = y(p.value) - padT < 20 ? y(p.value) + 18 : y(p.value) - 10;
    dots += `<circle cx="${x(p.year).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="4.5" fill="${color}" stroke="#fffdf8" stroke-width="1.5"/>`;
    dots += `<text x="${x(p.year).toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#1c1917">${esc(num(p.value))}</text>`;
    dots += `<text x="${x(p.year).toFixed(1)}" y="${h - 12}" text-anchor="middle" font-size="11" fill="#57534e">${esc(label)}</text>`;
  });
  const unit = opts.unit ? `<text x="${padL}" y="12" font-size="11" fill="#57534e">Satuan: ${esc(opts.unit)}</text>` : '';
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${esc(opts.ariaLabel || 'Grafik garis tren')}">${unit}${g}<path d="${path}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${dots}</svg>`;
}

// Horizontal bar chart for comparisons. items: [{label, value}].
export function barChart(items, opts = {}) {
  const w = opts.width || 760;
  const rowH = opts.rowHeight || 34;
  const labelW = opts.labelWidth || 150;
  const h = items.length * rowH + 34;
  const color = opts.color || '#b3352b';
  const max = Math.max(...items.map((i) => i.value));
  const decimals = opts.decimals !== undefined ? opts.decimals : max < 10 ? 2 : 0;
  let rows = '';
  items.forEach((it, i) => {
    const y = 14 + i * rowH;
    const bw = Math.max(2, ((it.value / max) * (w - labelW - 90)).toFixed(1));
    rows += `<text x="0" y="${y + 13}" font-size="12" fill="#1c1917">${esc(it.label)}</text>`;
    rows += `<rect x="${labelW}" y="${y}" width="${bw}" height="18" rx="2" fill="${color}"/>`;
    rows += `<text x="${labelW + Number(bw) + 8}" y="${y + 13}" font-size="12" font-weight="700" fill="#1c1917">${esc(num(it.value, decimals))}</text>`;
  });
  const unit = opts.unit ? `<text x="0" y="${h - 6}" font-size="11" fill="#57534e">Satuan: ${esc(opts.unit)}</text>` : '';
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${esc(opts.ariaLabel || 'Grafik batang perbandingan')}">${rows}${unit}</svg>`;
}

// Small sparkline for the home hero. points: [{year, value}].
export function sparkline(points, opts = {}) {
  const w = opts.width || 220;
  const h = opts.height || 56;
  const color = opts.color || '#b3352b';
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 0.001);
  const x = (i) => 4 + (i / Math.max(points.length - 1, 1)) * (w - 8);
  const y = (v) => 6 + (1 - (v - min) / span) * (h - 12);
  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`)
    .join(' ');
  const last = points[points.length - 1];
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Sparkline tren: nilai terakhir ${esc(num(last.value))}"><path d="${path}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/><circle cx="${x(points.length - 1).toFixed(1)}" cy="${y(last.value).toFixed(1)}" r="3.5" fill="${color}"/></svg>`;
}

// Schematic map of Indonesia (NOT to scale, NOT official borders).
// Shading shows relative population weight per island, darkest = Jawa.
// Always rendered together with a data table of provinces (the accessible alternative).
export function indonesiaMap(opts = {}) {
  const color = opts.color || '#1d4e5f';
  const w = 760;
  const h = 340;
  const islands = [
    // Sumatera — long diagonal island, north-west.
    { d: 'M78,58 L118,34 L152,66 L176,128 L168,196 L138,222 L104,186 L76,118 Z', fill: '#c9d8dc', name: 'Sumatera' },
    // Kalimantan — large central island.
    { d: 'M292,66 L392,44 L448,84 L452,150 L420,206 L342,214 L292,168 L276,108 Z', fill: '#dbe4e6', name: 'Kalimantan' },
    // Jawa — long thin island, the most populous.
    { d: 'M176,238 L428,226 L440,244 L186,258 Z', fill: color, name: 'Jawa' },
    // Sulawesi — K-shaped island.
    { d: 'M486,108 L522,92 L540,118 L560,96 L582,128 L556,152 L566,186 L536,196 L516,166 L492,150 Z', fill: '#dbe4e6', name: 'Sulawesi' },
    // Papua — large eastern island.
    { d: 'M618,132 L716,118 L752,150 L726,196 L648,202 L612,168 Z', fill: '#e8e2d2', name: 'Papua' },
    // Bali + Nusa Tenggara — small chain east of Jawa.
    { d: 'M452,252 L470,248 L474,258 L456,262 Z', fill: '#c9d8dc', name: 'Bali' },
    { d: 'M486,256 L540,250 L544,260 L490,266 Z', fill: '#dbe4e6', name: 'Nusa Tenggara' },
    // Maluku — small islands north-east of Sulawesi.
    { d: 'M560,84 L572,80 L576,92 L562,96 Z', fill: '#e8e2d2', name: 'Maluku' },
  ];
  let shapes = '';
  islands.forEach((is) => {
    shapes += `<path d="${is.d}" fill="${is.fill}" stroke="#fffdf8" stroke-width="2" stroke-linejoin="round"/>`;
  });
  const labels = [
    { x: 118, y: 130, text: 'Sumatera', anchor: 'middle' },
    { x: 364, y: 140, text: 'Kalimantan', anchor: 'middle' },
    { x: 300, y: 218, text: 'Jawa — 55,93% penduduk', anchor: 'middle', bold: true },
    { x: 534, y: 220, text: 'Sulawesi', anchor: 'middle' },
    { x: 682, y: 160, text: 'Papua', anchor: 'middle' },
    { x: 516, y: 286, text: 'Bali · Nusa Tenggara', anchor: 'middle' },
  ];
  let labs = '';
  labels.forEach((l) => {
    labs += `<text x="${l.x}" y="${l.y}" text-anchor="${l.anchor}" font-size="${l.bold ? 13 : 12}" font-weight="${l.bold ? 700 : 400}" fill="#1c1917">${esc(l.text)}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Peta skematis Indonesia: Jawa menampung 55,93 persen penduduk, Sumatera, Kalimantan, Sulawesi, dan Papua menyusul. Peta ini skematis, bukan skala dan bukan batas resmi.">${shapes}${labs}<text x="8" y="330" font-size="11" fill="#57534e">Peta skematis — bukan skala, bukan batas resmi. Warna gelap = pulau terpadat.</text></svg>`;
}
