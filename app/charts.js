// Angka Nusantara — chart builders.
// Every chart is hand-drawn SVG built from the dataset in data.js: no chart
// library, no canvas, no network. Functions return SVG strings; views in
// main.js place them in the page.

const TEAL = '#0f5c6e';
const TERRA = '#c84b31';
const INK = '#182026';
const MUTED = '#5c6670';
const GRID = '#ddd6c8';

// Format a number the Indonesian way: 5,03 — comma decimal, dot thousands.
export function num(value, decimals = 2) {
  return value.toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// Nice axis ticks for a numeric range.
function ticks(min, max, count = 4) {
  if (min === max) return [min];
  const step = (max - min) / count;
  const out = [];
  for (let i = 0; i <= count; i++) out.push(min + step * i);
  return out;
}

// A line chart of {year, value} points. Handles negative values and
// non-consecutive years (e.g. 2020, 2022, 2023, 2024).
export function lineChart(series, opts = {}) {
  const w = opts.width || 720;
  const h = opts.height || 300;
  const padL = 56;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const color = opts.color || TEAL;
  const values = series.map((p) => p.value);
  let min = Math.min(...values);
  let max = Math.max(...values);
  const span = max - min || 1;
  min -= span * 0.12;
  max += span * 0.12;
  const years = series.map((p) => p.year);
  const xMin = Math.min(...years);
  const xMax = Math.max(...years);
  const xRange = xMax - xMin || 1;
  const x = (year) => padL + ((year - xMin) / xRange) * (w - padL - padR);
  const y = (v) => padT + (1 - (v - min) / (max - min)) * (h - padT - padB);

  const gridLines = ticks(min, max, 4)
    .map((t) => {
      const yy = y(t);
      return `<line x1="${padL}" y1="${yy}" x2="${w - padR}" y2="${yy}" stroke="${GRID}" stroke-width="1"/><text x="${padL - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="${MUTED}">${num(t, 1)}</text>`;
    })
    .join('');

  const zeroLine =
    min < 0 && max > 0
      ? `<line x1="${padL}" y1="${y(0)}" x2="${w - padR}" y2="${y(0)}" stroke="${INK}" stroke-width="1" stroke-dasharray="3 3"/>`
      : '';

  const points = series.map((p) => `${x(p.year).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const area =
    `<polygon points="${padL},${y(min)} ${points} ${x(series[series.length - 1].year).toFixed(1)},${y(min)}" fill="${color}" fill-opacity="0.07"/>`;
  const line = `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  const dots = series
    .map(
      (p) =>
        `<circle cx="${x(p.year)}" cy="${y(p.value)}" r="4" fill="#fff" stroke="${color}" stroke-width="2.5"><title>${p.label || p.year}: ${num(p.value)}</title></circle>`,
    )
    .join('');
  const tickYs = ticks(min, max, 4).map((t) => y(t));
  const labels = series
    .map((p) => {
      const lx = Math.min(Math.max(x(p.year), 34), w - 34);
      const ly = y(p.value);
      // Value labels sit above their point, unless the point is so high
      // the label would leave the chart — then it goes below. A label
      // over the leftmost point can collide with the y-axis tick labels,
      // so that one shifts right, clear of the tick column, instead.
      const nearTick =
        lx - 26 < padL && tickYs.some((ty) => Math.abs(ly - 10 - (ty + 4)) < 12);
      const above = ly > 30;
      const labelX = nearTick && above ? padL + 34 : lx;
      const labelY = above ? ly - 10 : ly + 18;
      return `<text x="${labelX}" y="${labelY}" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">${num(p.value)}</text>`;
    })
    .join('');
  const xLabels = series
    .map(
      (p) =>
        `<text x="${x(p.year)}" y="${h - 12}" text-anchor="middle" font-size="11" fill="${MUTED}">${p.label || p.year}</text>`,
    )
    .join('');

  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Grafik garis">${gridLines}${zeroLine}${area}${line}${dots}${labels}${xLabels}</svg>`;
}

// A horizontal bar chart of {label, value} items, sorted as given.
export function barChart(items, opts = {}) {
  const w = opts.width || 720;
  const rowH = opts.rowHeight || 34;
  const labelW = opts.labelWidth || 150;
  const h = items.length * rowH + 34;
  const color = opts.color || TEAL;
  const hiColor = opts.highlightColor || TERRA;
  const max = Math.max(...items.map((i) => i.value));
  const decimals = opts.decimals !== undefined ? opts.decimals : 2;
  const rows = items
    .map((item, i) => {
      const y = 8 + i * rowH;
      const barW = Math.max(2, ((w - labelW - 90) * item.value) / max);
      const fill = item.highlight ? hiColor : color;
      return `<text x="0" y="${y + 15}" font-size="12.5" fill="${INK}">${item.label}</text>` +
        `<rect x="${labelW}" y="${y}" width="${barW}" height="20" rx="3" fill="${fill}"/>` +
        `<text x="${labelW + barW + 8}" y="${y + 15}" font-size="12.5" font-weight="700" fill="${INK}">${num(item.value, decimals)}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Grafik batang">${rows}</svg>`;
}

// A tiny sparkline for KPI cards: no axes, just the shape of the series.
export function sparkline(series, opts = {}) {
  const w = opts.width || 180;
  const h = opts.height || 44;
  const color = opts.color || TEAL;
  const values = series.map((p) => p.value);
  let min = Math.min(...values);
  let max = Math.max(...values);
  const span = max - min || 1;
  min -= span * 0.15;
  max += span * 0.15;
  const years = series.map((p) => p.year);
  const xMin = Math.min(...years);
  const xMax = Math.max(...years);
  const xRange = xMax - xMin || 1;
  const x = (year) => 4 + ((year - xMin) / xRange) * (w - 8);
  const y = (v) => 4 + (1 - (v - min) / (max - min)) * (h - 8);
  const points = series.map((p) => `${x(p.year).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const last = series[series.length - 1];
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${points}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(last.year)}" cy="${y(last.value)}" r="3.5" fill="${color}"/></svg>`;
}

// A schematic map of Indonesia — hand-drawn island shapes from a simple
// lon/lat projection (x = (lon-95)*15, y = (6-lat)*16), not a traced map.
// Dots mark provinces. In dense Java, dots carry numbers and the legend
// below the map names them — the standard fix for crowded labels.
// `num` draws a number inside the dot; `label` draws a text label above it.
export function indonesiaMap(markers, opts = {}) {
  const w = 720;
  const h = 340;
  const islands = [
    // Sumatra
    'M6 8 L28 16 L46 30 L66 52 L88 82 L112 112 L132 138 L152 164 L164 190 L152 198 L128 186 L104 164 L78 136 L52 104 L28 66 L12 36 Z',
    // Java
    'M150 200 L180 194 L220 190 L260 192 L295 202 L292 212 L270 222 L230 230 L190 228 L158 216 Z',
    // Kalimantan
    'M212 84 L250 56 L300 34 L332 30 L344 60 L340 100 L336 130 L324 158 L296 162 L262 156 L228 142 L210 116 Z',
    // Sulawesi
    'M386 76 L410 66 L432 78 L430 96 L438 112 L424 126 L404 138 L392 158 L384 182 L372 186 L364 162 L360 132 L358 100 L368 82 Z',
    // Papua
    'M540 116 L580 118 L620 128 L660 134 L692 140 L688 168 L676 200 L660 224 L632 232 L606 218 L584 196 L556 172 L540 146 Z',
    // Bali, NTB, NTT
    'M298 232 L312 230 L316 238 L302 240 Z',
    'M322 234 L338 232 L342 240 L326 242 Z',
    'M352 238 L380 236 L386 244 L358 246 Z',
    // Maluku
    'M484 82 L494 80 L496 90 L486 92 Z',
    'M494 150 L506 148 L508 158 L496 160 Z',
  ];
  const land = islands
    .map((d) => `<path d="${d}" fill="#dce8dd" stroke="#7d9b8a" stroke-width="1.2" stroke-linejoin="round"/>`)
    .join('');
  const ipmColor = (v) => {
    if (v === undefined || v === null) return TEAL;
    if (v >= 80) return '#0d3b47';
    if (v >= 75) return '#1e6476';
    if (v >= 70) return '#4e92a4';
    if (v >= 65) return '#9ec5ce';
    return '#c84b31';
  };
  const dots = markers
    .map((m) => {
      const numbered = m.num !== undefined;
      const r = numbered ? 7 : m.size ? 4 + m.size * 8 : 6;
      const fill = m.ipm !== undefined ? ipmColor(m.ipm) : TERRA;
      const inner = numbered
        ? `<text x="${m.x}" y="${m.y + 3.5}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${m.num}</text>`
        : '';
      const label = m.label
        ? `<text x="${m.x + (m.labelDx || 0)}" y="${m.y - r - 5 + (m.labelDy || 0)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${INK}">${m.label}</text>`
        : '';
      return `<g><circle cx="${m.x}" cy="${m.y}" r="${r}" fill="${fill}" fill-opacity="0.92" stroke="#fff" stroke-width="1.5"><title>${m.name}: ${m.text || ''}</title></circle>${inner}${label}</g>`;
    })
    .join('');
  const compass =
    `<g><text x="${w - 8}" y="24" text-anchor="end" font-size="15" font-weight="700" fill="${INK}">U</text><text x="${w - 8}" y="${h - 8}" text-anchor="end" font-size="12" fill="#33414a">Peta skematis — bukan peta batas resmi</text></g>`;
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Peta skematis Indonesia">${land}${dots}${compass}</svg>`;
}

// Legend line for numbered map dots: "1 Banten · 2 DKI Jakarta · …".
export function mapLegend(items) {
  return items.map((item) => `<strong>${item.num}</strong> ${item.name}`).join(' · ');
}

// Marker positions on the schematic map above (x, y in the 720x340 box).
// Java dots are staggered slightly so numbered markers do not touch.
export const MAP_SPOTS = {
  'Sumatera Utara': { x: 55, y: 38 },
  Riau: { x: 96, y: 88 },
  'Sumatera Selatan': { x: 147, y: 144 },
  Lampung: { x: 154, y: 182 },
  Banten: { x: 166, y: 196 },
  'DKI Jakarta': { x: 178, y: 202 },
  'Jawa Barat': { x: 190, y: 210 },
  'Jawa Tengah': { x: 228, y: 206 },
  'DI Yogyakarta': { x: 234, y: 220 },
  'Jawa Timur': { x: 264, y: 212 },
  'Sulawesi Selatan': { x: 366, y: 178 },
  Bali: { x: 303, y: 234 },
  'Kalimantan Timur': { x: 331, y: 104 },
  'Papua Pegunungan': { x: 658, y: 162 },
  'Papua Tengah': { x: 607, y: 150 },
  'Kep. Riau': { x: 142, y: 82 },
};

// Provinces whose dots sit in the crowded Java cluster: they get numbers.
export const JAVA_CLUSTER = ['Banten', 'DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur'];
