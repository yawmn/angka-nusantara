# Angka Nusantara v2 — Build Notes (rebuild from scratch, 27 Nov 2026, 01:2x WIB)

Bounty: best-national-statistics-site-20261126-0539 ($50, 10 x $5). Deadline Sun 29 Nov 12:39 WIB.
Round 1 cutoff Fri 27 Nov 06:39 WIB. V1 submission 01a2168d (accepted, dev-scored, blind) stays the
live fallback — this rebuild is BUILD-ONLY, no submit, no GitHub repo, no push.

Workdir: ~/workspace/makefun-stats-site-20261126/rebuild-v2/
V1 (reference only — READ, never copied): ~/workspace/makefun-stats-site-20261126/repo/
Validation of v1 (defect list): ~/workspace/makefun-web-skill-rewrite/VALIDATION.md
  (QC 18 tally: 5 PASS / 6 PARTIAL / 7 BELUM TERUJI)

## 0. Site type + priorities (skill §4)

Site type: National Statistics. Priority components (full depth): Data Visualization,
Testing & Debugging, Visual Self-Critique. Risk lenses: Data Integrity, accuracy,
accessibility. Other components at base depth, never skipped.

## 1. Design Intelligence — rationale BEFORE coding (skill §4.1, QC #15)

- Site type: National Statistics, storytelling form (not a professional analyst console).
- Persona: warga Indonesia / pelajar / jurnalis yang membuka situs untuk menjawab
  "bagaimana kabar Indonesia?" — bukan analis yang memindai 50 tabel sekaligus.
- Data character: 10 indikator headline, masing-masing satu deret waktu pendek
  (3–6 titik) + satu set perbandingan batang + peta untuk 4 indikator. Sedikit angka
  besar yang bercerita, bukan lautan tabel.
- Deciding judging criterion: screenshot-first pairwise — juri melihat lembar
  screenshot dulu; satu angka raksasa + satu grafik per halaman terbaca jauh lebih
  kuat dalam thumbnail daripada grid KPI yang padat.
- Chosen direction (from §4.1 menu): **Infographic magazine** — statistik sebagai
  storytelling: angka besar sebagai headline, satu grafik per halaman, warna seksi
  yang kuat per kategori, latar kertas krem dan tinta.
  Justification in one sentence: karena datanya sedikit angka besar yang masing-masing
  punya cerita (pertumbuhan 5,11%, kemiskinan 8,07%, IPM 76,59), majalah infografik
  membuat setiap angka jadi headline yang terbaca di thumbnail, sementara dashboard
  putih v1 menyamarkan angka-angka itu di antara kartu-kartu yang seragam.
- This is NOT v1: v1 was clean white dashboard, teal accent, sidebar-less KPI grid.
  V2 is editorial cream/paper-and-ink with vermilion accent — different background,
  different type (serif display), different hierarchy (headline-first, one chart per
  spread), different section color system. Blind-default ban checked: adjectives,
  grid, and motif differ from v1 in every row of the contract below.

## 2. Design contract (skill §4.1)

- Concept sentence: "Koran data Indonesia" — majalah data cetak yang bisa dijelajahi.
- 3 visual adjectives: editorial, hangat, tegas.
- Brand motif: garis penggaris (ruled rules), tab warna seksi, angka raksasa.
- Grid: satu kolom, max 1080px, halaman seperti spread majalah; tiap kategori punya
  warna seksi sendiri (ekonomi = terakota #8a3324, penduduk = biru laut #1d4e5f,
  sosial = okar #7a5c00, pembangunan = hijau hutan #2f5233).
- Type roles: display serif (Georgia, 'Times New Roman', serif) untuk angka besar +
  judul; body sans sistem (system-ui) untuk teks. Maks 2 keluarga. Body ≥16px di HP,
  line-height 1.5–1.75.
- Color roles: background kertas #faf6ee, tinta #1c1917, teks sekunder #57534e,
  aksen vermilion #b3352b, border #d6cfc0, sukses/hijau #2f5233, peringatan #b45309.
  Kontras teks normal ≥4.5:1 (diukur di §QC #11).
- Component treatments: kartu = kertas putih dengan garis atas warna seksi 4px;
  tombol = tinta penuh dengan teks kertas; chip kategori = outline warna seksi.
- Motion signature: nyaris tanpa gerak — hover garis bawah saja; hormati
  prefers-reduced-motion (tanpa transisi bila diminta).
- Mobile interpretation: satu kolom; angka raksasa mengecil proporsional; grafik
  lebar penuh; tabel jadi kartu bertumpuk (guide responsive-table).
- One memorable moment: cover beranda — masthead "ANGKA NUSANTARA" + dateline +
  angka raksasa pertumbuhan ekonomi 5,11% dengan sparkline + strip peta provinsi.

## 3. Tokens (skill §4.1)

- Type scale: 0.875 / 1 / 1.125 / 1.5 / 2 / 3.25 / 4.5rem (display).
- Spacing base-4: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64px.
- Radii: 2px kartu, 999px chip/pill. Shadow: hitam 10% tipis.
- Transitions: 150ms hover saja, transform/opacity only.

## 4. Architecture (skill §4.2)

- Files: app/index.html, app/style.css, app/main.js (hash router + views),
  app/data.js (embedded data from ledger), app/charts.js (SVG line/bar/map),
  app/charts.js (SVG line/bar/map), data-ledger.json (root, one record per
  figure — NOT under app/, to keep app/ free of URL strings), main.ts (root,
  rewritten),
  vendor/makefun-frontend.ts (kit, unchanged), screenshots/ (4), README.md, LICENSE.
- Routes: #/ (home), #/jelajah (browse), #/kategori/:id, #/indikator/:id,
  #/bandingkan (compare), #/tentang (about). Bad hash → halaman tidak ditemukan.
- States: populated, empty search result, not-found. Semua nyata, tanpa placeholder.
- Data flow one-way: data-ledger.json → data.js → render functions. No fetch().

## 5. Data (skill §3)

- Country/topic: Indonesia, BPS. Same 10 indicators as v1 (re-verified — see ledger).
- Verification: per-figure records in data-ledger.json at the repo root (id, data_class=official,
  value, unit, year/reference date, source_url, verification_method, category).
  source_url menunjuk ke indeks rilis resmi BPS + detail rilis (judul + tanggal)
  per record; tidak ada URL dalam yang dikarang.
- Mixed years disclosed on the page: "Kemiskinan & IPM sampai 2026, sisanya 2025"
  (home + about). Derived values (perubahan %, pangsa) carry formula + input_ids
  in the ledger.

## 6. Modern Web Guidance (skill §4.3) — searched + retrieved BEFORE coding

- "responsive data table" → guide `responsive-table` (retrieved, 2026-11-27 01:2x WIB).
  Applied: semantic <table>/<thead>/<tbody>/<th>; wrapper tabindex="0" role="region"
  aria-label; sticky thead; stacked card layout under 600px via @container with
  data-label injection.
  Quote: "Use standard `<table>` elements with `<thead>`, `<tbody>`, and `<th>`
  elements." / "Add a `tabindex=\"0\"` attribute to the container, to ensure that
  people using only a keyboard can consistently scroll the table."
- "navbar" → guide `navbar` (retrieved). Applied: one <nav> landmark, aria-current="page"
  on the current link (never color alone — underline + bold), menu button with
  popovertarget + aria-controls for narrow widths, :focus-visible rings.
  Quote: "Use `aria-current=\"page\"` to identify the current page." / "Do not
  indicate the current page with color alone (WCAG 1.4.1)."
  Override recorded: the guide's measurement-based is-wide switching (ResizeObserver
  measuring scrollWidth) was NOT applied — with only 4 short links a CSS breakpoint
  (inline ≥768px, popover menu below) is deterministic and simpler; the popover
  fallback (fixed offset before anchor()) IS applied.
- "accessibility" → guide `accessibility` (retrieved). Applied: skip link to <h1
  tabindex="-1", lang="id" on <html>, :focus-visible styling (not :focus),
  visually-hidden utility for icon-only button labels.
  Quote: "Provide skip links prior to repeated content like site headers with
  navigation" / "Use `:focus-visible` when styling focus indicators" /
  "Always apply the `lang` attribute to the page's `<html>` element".
- Patterns checked but NOT applied: dark-mode toggle (single coherent light theme —
  no toggle by design), form validation (search is a plain labelled input with live
  filtering, no submit/validation state), dialog (no dialogs in the site).

## 7. Controls inventory (skill §4.5) — to be filled by the live test run

(See §11 below.)

## 8. Self-critique cycle (skill §4.6) — to be filled after first screenshots

(See §12 below.)

## 9. QC 18 table — to be filled at the end with evidence paths

(See §13 below.)

## 10. Quality Gate (skill §5 #18) — to be filled last

(See §14 below.)

## 11. Per-control test record

Final run (run 5, after D6/D7 fixes): 25/25 PASS. Full machine record:
`evidence/control-record.json`. Summary table:

| # | Control | Where | Should do | Viewport | Steps | Observed | Result |
|---|---------|-------|-----------|----------|-------|-----------|--------|
| 1 | Skip link | header, all pages | focus moves to #content | 1280x800 | Tab, Enter | visible on focus=true, focus on #content=true | PASS |
| 2 | Nav: Jelajah | masthead | goes to #/jelajah | 1280x800 | click nav Jelajah | hash=#/jelajah, aria-current="Jelajah" | PASS |
| 3 | Nav: Bandingkan | masthead | goes to #/bandingkan | 1280x800 | click nav Bandingkan | hash=#/bandingkan, aria-current="Bandingkan" | PASS |
| 4 | Nav: Tentang | masthead | goes to #/tentang | 1280x800 | click nav Tentang | hash=#/tentang, aria-current="Tentang" | PASS |
| 5 | Nav: Beranda | masthead | goes to #/ | 1280x800 | click nav Beranda | hash=#/, aria-current="Beranda" | PASS |
| 6 | Release link | home releases | opens the indicator detail | 1280x800 | click first release link | hash=#/indikator/ipm | PASS |
| 7 | Headline strip link | home | opens the indicator detail | 1280x800 | click 2nd headline | hash=#/indikator/kemiskinan | PASS |
| 8 | Search "kemiskinan" | jelajah | shows 1 matching card | 1280x800 | type kemiskinan | 1 card(s) | PASS |
| 9 | Search no match | jelajah | shows empty state | 1280x800 | type zzz-tidak-ada | empty visible=true | PASS |
| 10 | Sort value-desc | jelajah | first card = Kepadatan Penduduk (16.165) | 1280x800 | select value-desc | first="Kepadatan Penduduk" | PASS |
| 11 | Chip Sosial | jelajah | shows 2 cards | 1280x800 | click chip Sosial | 2 card(s) | PASS |
| 12 | Chip Semua | jelajah | shows 10 cards | 1280x800 | click chip Semua | 10 card(s) | PASS |
| 13 | Section "Lihat semua" | home Ekonomi | opens category page with 3 spreads | 1280x800 | click first Lihat semua | hash=#/kategori/ekonomi, spreads=3 | PASS |
| 14 | Chart toggle → batang | detail kemiskinan | shows bar chart, aria-pressed=true | 1280x800 | click Perbandingan (batang) | rects=3, pressed=true | PASS |
| 15 | Chart toggle → garis | detail kemiskinan | shows line chart again | 1280x800 | click Tren (garis) | path=true, pressed=true | PASS |
| 16 | Detail back link | detail | returns to Jelajah | 1280x800 | click Kembali ke Jelajah | hash=#/jelajah | PASS |
| 17 | Compare select B | bandingkan | second column becomes IPM | 1280x800 | select IPM in B | IPM shown=true | PASS |
| 18 | Compare swap | bandingkan | columns swap order | 1280x800 | click Tukar | order=IPM \| Pertumbuhan Ekonomi | PASS |
| 19 | Compare swap selects | bandingkan | select values swap too | 1280x800 | click Tukar (same step) | sel-a=ipm | PASS |
| 20 | Bad hash | router | shows 404 page, not blank | 1280x800 | goto #/tidak-ada | h1="Halaman tidak ditemukan" | PASS |
| 21 | Touch targets ≥44px | jelajah + nav | all interactive controls ≥44px tall | 1280x800 | measure bounding boxes | min=44px, n=9 | PASS |
| 22 | Menu button (mobile) | masthead 390px | opens the nav popover | 390x844 | click Menu | menu open=true | PASS |
| 23 | Mobile nav link | popover menu 390px | navigates to Jelajah | 390x844 | click Jelajah in menu | hash=#/jelajah | PASS |
| 24 | Search (mobile) | jelajah 390px | shows 1 matching card | 390x844 | type ipm | 1 card(s) | PASS |
| 25 | Compare swap (mobile) | bandingkan 390px | columns swap order | 390x844 | click Tukar | order=Kemiskinan \| Pertumbuhan Ekonomi | PASS |

Console (same run): 0 errors / 0 warnings on all 8 routes (#/, #/jelajah,
#/kategori/ekonomi, #/indikator/kemiskinan, #/indikator/jumlah-penduduk,
#/bandingkan, #/tentang, #/tidak-ada) + mobile 390px.
Responsive (same run): 320 / 768 / 1024 / 1920 — scrollW == innerW on home
and detail at every width, no horizontal scroll, 0 errors.

## 12. Self-critique cycle 1 — Build → Screenshot → Inspect → Defects → Improve → Screenshot Again

First render: 27 Nov 2026 ~01:35 WIB, verify run 1 (tools/verify.mjs all).
Console 0 errors / 0 warnings on all 8 routes; responsive 320/768/1024/1920 no
horizontal scroll; controls 22/25 PASS (see §11 for the 3 fails).

Defect list:
| # | Screenshot | Location | Defect | Severity | Fix | Re-render confirms |
|---|------------|----------|--------|----------|-----|-------------------|
| D1 | 4-phone.png | Mobile nav, all pages | Nav popover ALWAYS visible on narrow widths — author `display:flex` on `.site-menu` overrides the UA stylesheet's hiding of closed popovers. Menu covers the hero in the phone screenshot. | Blocks submit | Scoped mobile visibility to `.site-menu:popover-open` (display:flex only when open; `display:none` otherwise), per guide navbar fallback section. | Re-run verify; 4-phone.png must show closed menu. |
| D2 | 1-home.png | Home cover, 1280x800 | Headline-strip labels clipped at the 800px fold ("Pertumbuhan Ekonomi · 2025" half-cut). Cover reads unfinished at the bottom edge. | Should fix | Tightened hero: brand 2.5→2.25rem, question 2.25→2rem, big number 4.5→4rem, strip margin 24→16px. | Re-render 1-home.png: strip + labels fully inside 800px. |
| D3 | 2-detail.png | Detail chart, kemiskinan | First point value label "9,36" collides with top gridline label "9,51" (both at top-left). Same crowding in compare mini-charts. | Should fix | charts.js: value label goes BELOW the point when the point is within 20px of the chart top. | Re-render 2-detail.png + 3-compare.png. |
| D4 | 4-phone.png | Mobile masthead | Brand tagline wraps to 3 lines ("STATISTIK INDONESIA, DIBACA SEPERTI / KORAN"). | Polish | Mobile: brand small 0.75rem, letter-spacing 0.1em. | Re-render 4-phone.png. |
| D5 | verify run 1 | Browse search | Search "ipm" returns 0 cards — acronyms (IPM, TPT, IHK, PDB) are not searchable; users search by acronym. Real UX defect, not a test artifact. | Should fix | Added `keywords` per indicator in data.js; search matches name + question + keywords + category. | Re-run: search "ipm" → 1 card (mobile test). |
| D6 | 1-home.png + 3-compare.png (confirmation round) | Big numbers, all %-indicators | Double unit: "5,11% % per tahun · 2025" and "8,07% % penduduk · 2026" — latest.display already ends with "%" and the unit string also starts with "%". Visible on the COVER. | Blocks submit | main.js `displayUnit(ind)` helper: drops the leading "%" from the unit only when the display already ends with "%"; applied at all 6 big-number sites (home hero, spreads, cards, detail, compare). Kicker and chart unit labels keep the full unit. | Re-render 1-home.png: "5,11% per tahun · 2025"; 2-detail.png: "8,07% penduduk · 2026". |
| D7 | 2-detail.png (confirmation round) | Kemiskinan lede + home releases | "Angka terendah sejak BPS pertama kali merilis data kemiskinan pada 1960" — the year 1960 is unsupported; no source found for it (BPS poverty series does not start in 1960). | Should fix | Reworded to "Angka terendah dalam seri data kemiskinan BPS" (lede + release detail), which the Mar 2026 fact-check supports ("titik terendah dalam seri BPS"). | Re-render 2-detail.png; grep confirms no "1960" left in app/. |
| — | verify run 1 | Skip link / touch targets | Two test artifacts, NOT site defects: (a) skip-link visibility check ran mid-transition (150ms slide-in) — focus DID reach #content; (b) touch-target measurement included the desktop-hidden menu button (height 0). | Test fix only | verify.mjs: 400ms wait after Tab; skip display:none controls in touch measurement. | Re-run: expect 25/25. |

Cycle-1 confirmation (after D1–D5 fixes): verify run 2, 25/25 PASS, console 0/0,
responsive clean; re-rendered 1-home.png / 4-phone.png / 2-detail.png /
evidence/detail-320.png inspected — D1 closed (menu shut), D2 closed (strip
labels legible at fold), D4 closed (tagline 2 lines), D3 improved (label below
the point; residual: still close to the "9,51" gridline label at top-left,
legible — polish, not blocking).
Cycle-2 confirmation (after D6–D7 fixes): verify run 5, 25/25 PASS; screenshots
re-rendered (tools/shots.mjs, 0 console errors); 1-home.png and 2-detail.png
re-inspected — D6 closed, D7 closed. No new defects found in the second
confirmation round.

9-dimension scorecard (1–5, from actual renders):
| Dimension | Score | Evidence |
|-----------|-------|----------|
| 1 visual hierarchy | 5 | Masthead → question → giant 5,11% → strip is unmistakable in 1-home.png at full size and thumbnail. |
| 2 layout/composition | 4 | Home cover strong; compare mini-chart axis labels crowd at the 800px fold in 3-compare.png. |
| 3 typography/readability | 5 | Serif display + 16px+ body, line-height 1.5–1.75; no clipping after D2/D4 fixes; D6 double-% fixed. |
| 4 color/contrast | 5 | Measured 4.66–17.49:1 on paper; every text color ≥4.5:1 (see QC #11). |
| 5 consistency | 5 | Category color system + ruled rules + 4px section tops applied on every page. |
| 6 content density/whitespace | 4 | Home spread breathes; detail chart area dense at top (D3 residual). |
| 7 data/chart clarity | 4 | Every chart answers a named question with units + time range; compare mini-charts' axis labels are small. |
| 8 responsive adaptation | 5 | 320/768/1024/1920 no h-scroll; phone menu + stacked tables verified live. |
| 9 interaction-state clarity | 5 | aria-current, pressed chart toggles, focus-visible rings all live-tested 25/25. |

## 13. QC 18 results

| # | Check | Result | Evidence |
|---|-------|--------|----------|
| 1 | Cover = most sellable working view | PASS | `screenshots/1-home.png` is the home dashboard (masthead + 5,11% hero + strip), first by name, 99,954 B, viewed. |
| 2 | Thumbnail legibility | PASS | Masthead + giant 5,11% + strip numbers legible at thumbnail size; strip labels fully inside the 800px fold after D2. |
| 3 | Responsive 320/768/1024/1920 | PASS | `evidence/control-record.json` responsive: scrollW == innerW on home + detail at all 4 widths, 0 errors; `evidence/detail-320.png` inspected. |
| 4 | Routes | PASS | 8 routes incl. bad hash → 404 page; console 0/0 on each (control-record.json `console`). |
| 5 | Controls | PASS | 25/25 live-tested desktop + mobile (§11). |
| 6 | Data verified + sourced | PASS | 45 ledger records; anchors confirmed 27 Nov 2026 against live BPS releases; 2 period-attribution errors fixed (garis kemiskinan, desa/kota); 1 unsupported claim fixed ("sejak 1960" → "dalam seri BPS"). |
| 7 | References gate (0 fetch, 0 external) | PASS | `grep fetch(` in app/ = 0; dossier text 70,401 B contains no external refs — the only "http" strings are the SVG `xmlns` namespace inside a `data:` favicon. |
| 8 | Screenshots (3–4, ≤256 KiB, ≤1280, ≥360) | PASS | 4 PNGs: 99,954 / 91,944 / 110,446 / 68,093 B; 1280x800 x3 + 390x844 x1. |
| 9 | Dossier byte-identical x2 runs | PASS | Two runs, sha256 `1fa0de593923552ee7f5c451bd7ea307fc09f545521fb292ab22572d8cfe72dd`, 567,848 B, schema makefun/dossier/v1, cover = image 0 (1-home.png). |
| 10 | Authorship (in-session, ≥30%) | PASS | All text files authored in-session via write/edit; only `vendor/makefun-frontend.ts` copied unchanged (sanctioned vendor exception); `main.ts` rewritten in own structure, 2 separate edits. |
| 11 | Accessibility (contrast ≥4.5:1, touch ≥44px) | PASS | Contrast measured: ink 16.22, accent 5.63, ekonomi 7.55, penduduk 8.44, sosial 5.80, pembangunan 8.20, muted 7.08, warn 4.66, white-on-ink 17.49 — all ≥4.5:1. Touch min 44px (9 controls). Skip link, lang="id", aria-current/labels live-tested. |
| 12 | Console (0 errors/warnings, all routes) | PASS | 0 errors / 0 warnings on all 8 routes + mobile (control-record.json `console`). |
| 13 | Modern Web Guidance | PASS | 3 guides retrieved BEFORE coding: `responsive-table`, `navbar`, `accessibility`, with quotes + 1 recorded override (§6). |
| 14 | Visual self-critique (full cycle + scorecard) | PASS | Cycle 1 (D1–D5) + confirmation round (D6, D7); before/after renders; 9-dimension scorecard filled (§12). |
| 15 | Design Intelligence | PASS | Rationale written before coding (§1–2); infographic-magazine direction genuinely differs from v1's white dashboard in every contract row. |
| 16 | Data Integrity (per-figure ledger) | PASS | `data-ledger.json`: 45 records, per-figure value/unit/year/source_url/verification_method; derived values carry formula + input_ids; mixed years disclosed on the page. |
| 17 | Functional Verification (per-control record) | PASS | §11: 25/25 with viewport, steps, observed result; evidence/control-record.json. |
| 18 | Quality Gate (6 bullets) | PASS | §14: all 6 bullets pass. |

## 14. Quality Gate record

| Bullet | Pass/Fail | Evidence |
|--------|-----------|----------|
| (a) no main feature broken | PASS | 25/25 controls live-tested; all 6 pages + 404 render. |
| (b) no untraceable fact / unlabeled simulation / unexplained derived value | PASS | 45 ledger records trace every figure; zero simulated figures; derived values carry formula + input_ids; 2 period errors + 1 unsupported claim corrected. |
| (c) mobile layout intact | PASS | 390x844 render inspected; 320px no h-scroll; menu popover opens/closes; touch ≥44px. |
| (d) no JavaScript errors | PASS | 0 errors / 0 warnings on all 8 routes + mobile. |
| (e) screenshots match the real site | PASS | Screenshots are real renders of the final code (tools/shots.mjs, re-run after the last data.js edit); 1-home.png + 2-detail.png + 3-compare.png re-inspected after D6/D7. |
| (f) bounty requirements met | PASS | Offline static SPA, 10 BPS indicators, 4 categories, home/browse/category/detail/compare/about, hand-drawn SVG charts + schematic map with data-table alternative, 4 screenshots in caps, dossier builds byte-identical, no entry fee (submit once only). |

## 15. Pairwise comparison (Muse's own checklist, skill §6/§8A)

Opponents (live feed, checked 27 Nov 2026 01:23 WIB via text fetches + search;
blind rounds hide all ranks/scores; leaderboard/feed are JS-rendered so no entry
rows or total count were retrievable — only 2 competitors surfaced):
- **Opponent 1 — S-Curve Atlas (@kiencx)**, https://make.fun/s/01a216f6-31c5-7001-ba8b-dce1cbcf860d :
  "Viet Nam's national statistics redrawn for its 34 provinces, every figure
  stamped with source and year". Submitted 26 Nov, Checked, Scored; authored
  99.4% (2,014 lines); build $16.10 in 2h 21m.
- **Opponent 2 — DataNusa (@sunny-badger-35)**, https://make.fun/s/01a216cc-6030-7109-adda-e8f41454f9f9 :
  bare title only, country/scope unknown. Submitted 25 Nov, Checked, Scored;
  authored 99.1% (854 lines); build $9.48 in 9m.
- Competitor entry images were NOT directly inspected (JS-rendered feed); the
  comparison below uses titles/descriptions + the winner-pattern checklist, per
  the skill §6 fallback. v2 vs v1 is NOT a pairwise opponent (v1 is the fallback).

| Checklist item | v2 | S-Curve Atlas | DataNusa |
|---|---|---|---|
| Country + scope specificity | WIN (tie) — Indonesia, 10 indicators, 4 categories, named | TIE — Vietnam, all 34 provinces, named | WIN — bare title, scope unknown |
| Every figure stamped with source + year | TIE — ledger + on-page source/year per figure | TIE — "every figure stamped with source and year" is its headline claim | WIN — unknown |
| Province-level depth | LOSS — top-10 province bars + schematic map + density table | WIN — all 34 provinces redrawn | WIN — unknown |
| Interactivity (search/sort/compare/chart toggle) | WIN — search incl. acronyms, sort, chips, compare + swap, chart toggle, all live-tested | UNKNOWN — title states no interactivity | WIN — 9-minute build suggests minimal |
| Data recency | WIN — figures to 2026 (poverty 8,07% Mar 2026, IPM 76,59 2026) | UNKNOWN — no vintage stated | UNKNOWN — no vintage stated |
| Screenshot-first cover impact | TIE — magazine cover: masthead + giant 5,11% hero (images not inspected, so visual craft cannot be ranked) | TIE — atlas/map cover claimed, not inspected | UNKNOWN — not inspected |
| Build weight | LOSS — ~70 KB app + ledger, 25/25 tests | WIN — 2,014 authored lines, $16.10, 2h 21m | WIN — 854 lines, 9m build |

Net: v2 wins on data recency + interactivity, ties on source-stamping and cover
craft (unverifiable without images), loses on province depth and raw build weight
to S-Curve Atlas. S-Curve Atlas is the strongest opponent; DataNusa is not
assessable beyond a light build.

## 16. Recommendation

**RECOMMEND: resubmit v2 (after the user's approval — ask-first still applies).**

Reasons:
- All 11 defects from the v1 evaluation are closed with evidence: cover is now
  the home dashboard; responsive verified at 4 widths; 25/25 controls live-tested;
  per-figure ledger (45 records); dossier byte-identical across 2 runs; contrast
  measured ≥4.5:1; console clean; 3 Modern Web guides applied with quotes;
  2 full self-critique rounds (7 defects fixed); design rationale written before
  coding; Quality Gate 6/6.
- v2 is factually MORE accurate than v1: the re-verification caught and fixed 2
  period-attribution errors (garis kemiskinan Rp595.242 and desa/kota 11,34%/6,66%
  were September 2024, not March 2026) and 1 unsupported claim ("sejak 1960"),
  and added the correct March 2026 values (Rp669.235; desa 10,67%, kota 6,34%).
- The magazine direction is a genuine differentiator vs v1's white dashboard and
  vs the two known competitors' framing (atlas vs bare title): a giant 5,11%
  hero + one chart per spread reads strongest in the screenshot-first pairwise
  judging the bounty uses.
- Ready well before Round 1 cutoff (Fri 27 Nov 06:39 WIB): build + verification
  finished ~01:40 WIB, leaving ~5 hours.

Risks / honest caveats:
- A resubmission RESTARTS the grading queue — v1 is already dev-scored
  ("scored, outcome not decided"). If v2 is submitted, v1's graded state is
  replaced by v2's fresh grading. The user must approve this trade explicitly.
- S-Curve Atlas (@kiencx) is a strong opponent on province depth (34 provinces)
  and build weight; v2 wins on recency + interactivity but cannot outrank it on
  depth. No score prediction is possible (blind rounds).
- Residual polish (not blocking): D3 label crowding at the top-left of the
  kemiskinan chart ("9,36" near gridline "9,51") is legible but still close;
  compare mini-chart axis labels are small.
- NOT done in this subagent session (flagged for the parent): the Gemini
  live-browser step (send leaderboard screenshot to Gemini in the shared session
  for ideas/structure review) — generic subagents cannot operate a live browser.
  Muse's own pairwise checklist (§15) is complete; Gemini input is optional
  before submit, not a blocker.
- If the user declines the resubmit, v1 stays live as the fallback — it is
  untouched, accepted, and dev-scored.
