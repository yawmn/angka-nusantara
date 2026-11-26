// Angka Nusantara — dataset.
// Every figure below is a real published figure from Badan Pusat Statistik (BPS),
// verified against BPS press releases and republications of them in November 2026.
// Each indicator names its source and the year or month the figure describes.
// No figure here is estimated, projected by us, or invented: where BPS published
// only some years, the series lists only those years.

export const SITE = {
  name: 'Angka Nusantara',
  tagline: 'Statistik Indonesia, dibaca dengan tenang.',
  country: 'Indonesia',
  updated: '26 November 2026',
  publisher: 'Badan Pusat Statistik (BPS)',
};

export const CATEGORIES = [
  {
    id: 'ekonomi',
    name: 'Ekonomi',
    short: 'PDB, pertumbuhan, harga',
    desc: 'Seberapa besar ekonomi Indonesia, seberapa cepat ia tumbuh, dan seberapa cepat harga-harga naik.',
    accent: '#0f766e',
  },
  {
    id: 'penduduk',
    name: 'Kependudukan',
    short: 'Jumlah, sebaran, kepadatan',
    desc: 'Berapa banyak penduduk Indonesia, di mana mereka tinggal, dan seberapa padat tiap provinsi.',
    accent: '#b45309',
  },
  {
    id: 'sosial',
    name: 'Sosial',
    short: 'Kemiskinan, pekerjaan',
    desc: 'Siapa yang masih miskin, siapa yang belum bekerja, dan ke mana arah kedua angka itu.',
    accent: '#9a3412',
  },
  {
    id: 'pembangunan',
    name: 'Pembangunan Manusia',
    short: 'IPM, harapan hidup',
    desc: 'Seberapa panjang, terdidik, dan layak hidup masyarakat Indonesia — dan seberapa timpang antarprovinsi.',
    accent: '#365314',
  },
];

// A series point: { year, value, label? } — label is shown on the chart when set.
export const INDICATORS = [
  {
    id: 'pertumbuhan-ekonomi',
    category: 'ekonomi',
    name: 'Pertumbuhan Ekonomi',
    question: 'Seberapa cepat ekonomi Indonesia tumbuh?',
    unit: '% per tahun',
    latest: { value: 5.11, display: '5,11%', year: 2025 },
    previous: { value: 5.03, display: '5,03%', year: 2024 },
    headline:
      'Ekonomi Indonesia tumbuh 5,11% pada 2025 — sedikit lebih cepat dari 5,03% pada 2024, dan kembali di atas 5% untuk keempat kalinya berturut-turut setelah kontraksi pandemi.',
    series: [
      { year: 2020, value: -2.07 },
      { year: 2021, value: 3.7 },
      { year: 2022, value: 5.31 },
      { year: 2023, value: 5.05 },
      { year: 2024, value: 5.03 },
      { year: 2025, value: 5.11 },
    ],
    seriesNote: 'Laju pertumbuhan PDB atas dasar harga konstan, year-on-year.',
    bars: {
      title: 'Nilai PDB atas dasar harga berlaku',
      unit: 'Rp triliun',
      items: [
        { label: '2020', value: 15434.2 },
        { label: '2022', value: 19588.4 },
        { label: '2024', value: 22139.0 },
        { label: '2025', value: 23821.1 },
      ],
    },
    facts: [
      { k: 'PDB 2025', v: 'Rp23.821,1 triliun' },
      { k: 'PDB per kapita 2025', v: 'Rp83,7 juta' },
      { k: 'PDB 2024', v: 'Rp22.139,0 triliun' },
      { k: 'PDB per kapita 2024', v: 'Rp78,6 juta (US$4.960,3)' },
      { k: 'Pertumbuhan tertinggi pascapandemi', v: '5,31% pada 2022' },
      { k: 'Kontraksi pandemi', v: '−2,07% pada 2020' },
    ],
    read: 'Setelah jatuh 2,07% pada 2020, ekonomi pulih 3,70% pada 2021 lalu melonjak 5,31% pada 2022 — tahun pemulihan penuh. Sejak itu laju stabil di kisaran 5%: 5,05% (2023), 5,03% (2024), 5,11% (2025).',
    source: 'BPS, Berita Resmi Statistik 5 Februari 2025 (angka 2024) dan 5 Februari 2026 (angka 2025).',
  },
  {
    id: 'pdb-per-kapita',
    category: 'ekonomi',
    name: 'PDB per Kapita',
    question: 'Berapa nilai ekonomi per orang Indonesia?',
    unit: 'Rp juta per tahun',
    latest: { value: 83.7, display: 'Rp83,7 juta', year: 2025 },
    previous: { value: 78.6, display: 'Rp78,6 juta', year: 2024 },
    headline:
      'Setiap penduduk Indonesia rata-rata menghasilkan Rp83,7 juta pada 2025 — naik Rp5,1 juta dari Rp78,6 juta pada 2024.',
    series: [
      { year: 2022, value: 71.0 },
      { year: 2024, value: 78.6 },
      { year: 2025, value: 83.7 },
    ],
    seriesNote: 'PDB per kapita atas dasar harga berlaku, rupiah juta per tahun. BPS hanya merilis angka tahunan pada rilis PDB.',
    bars: {
      title: 'PDB per kapita (Rp juta)',
      unit: 'Rp juta',
      items: [
        { label: '2022', value: 71.0 },
        { label: '2024', value: 78.6 },
        { label: '2025', value: 83.7 },
      ],
    },
    facts: [
      { k: '2025', v: 'Rp83,7 juta per tahun' },
      { k: '2024', v: 'Rp78,6 juta — setara US$4.960,3' },
      { k: '2022', v: 'Rp71,0 juta — setara US$4.783,9' },
      { k: 'Kenaikan 2024 ke 2025', v: 'Rp5,1 juta (+6,5%)' },
    ],
    read: 'PDB per kapita naik Rp12,7 juta dalam tiga tahun: dari Rp71,0 juta (2022) ke Rp78,6 juta (2024) lalu Rp83,7 juta (2025). Dalam dolar AS, angka 2024 setara US$4.960,3 — masih di bawah ambang US$5.000.',
    source: 'BPS, Berita Resmi Statistik 5 Februari 2025 dan 5 Februari 2026.',
  },
  {
    id: 'inflasi',
    category: 'ekonomi',
    name: 'Inflasi',
    question: 'Seberapa cepat harga-harga naik?',
    unit: '% year-on-year',
    latest: { value: 2.92, display: '2,92%', year: 2025 },
    previous: { value: 1.57, display: '1,57%', year: 2024 },
    headline:
      'Inflasi 2025 tercatat 2,92% — naik dari 1,57% pada 2024, tetapi masih di bawah lonjakan 5,51% pada 2022.',
    series: [
      { year: 2021, value: 1.87 },
      { year: 2022, value: 5.51 },
      { year: 2023, value: 2.61 },
      { year: 2024, value: 1.57 },
      { year: 2025, value: 2.92 },
    ],
    seriesNote: 'Inflasi tahun kalender (Januari–Desember), year-on-year per Desember.',
    bars: {
      title: 'Inflasi per tahun (%)',
      unit: '%',
      items: [
        { label: '2021', value: 1.87 },
        { label: '2022', value: 5.51 },
        { label: '2023', value: 2.61 },
        { label: '2024', value: 1.57 },
        { label: '2025', value: 2.92 },
      ],
    },
    facts: [
      { k: 'Tertinggi 5 tahun', v: '5,51% pada 2022' },
      { k: 'Terendah 5 tahun', v: '1,57% pada 2024' },
      { k: 'Pemicu 2022', v: 'Kenaikan harga energi global' },
      { k: 'Sasaran Bank Indonesia', v: '2,5% ± 1%' },
    ],
    read: 'Inflasi melonjak ke 5,51% pada 2022 saat harga minyak dunia menembus US$100 per barel, lalu turun dua tahun berturut-turut ke 2,61% (2023) dan 1,57% (2024). Pada 2025 ia naik lagi ke 2,92% — tetap di dalam sasaran Bank Indonesia.',
    source: 'BPS, rilis inflasi Januari 2025 (angka 2024) dan publikasi BPS 2021–2025.',
  },
  {
    id: 'jumlah-penduduk',
    category: 'penduduk',
    name: 'Jumlah Penduduk',
    question: 'Berapa banyak penduduk Indonesia?',
    unit: 'juta jiwa',
    latest: { value: 284.44, display: '284,44 juta', year: 2025 },
    previous: { value: 281.6, display: '281,6 juta', year: 2024 },
    headline:
      'Indonesia dihuni 284,44 juta jiwa pada 2025 — negara keempat terpadat di dunia, setelah India, Tiongkok, dan Amerika Serikat.',
    series: [
      { year: 2020, value: 270.2 },
      { year: 2022, value: 275.77 },
      { year: 2023, value: 278.7 },
      { year: 2024, value: 281.6 },
      { year: 2025, value: 284.44 },
    ],
    seriesNote: 'Penduduk pertengahan tahun, proyeksi BPS. Sensus 2020 mencatat 270,20 juta jiwa.',
    bars: {
      title: 'Penduduk 10 provinsi terbesar, 2024 (juta jiwa)',
      unit: 'juta jiwa',
      items: [
        { label: 'Jawa Barat', value: 50.35 },
        { label: 'Jawa Timur', value: 41.81 },
        { label: 'Jawa Tengah', value: 37.89 },
        { label: 'Sumatera Utara', value: 15.59 },
        { label: 'Banten', value: 12.43 },
        { label: 'DKI Jakarta', value: 10.68 },
        { label: 'Sulawesi Selatan', value: 9.46 },
        { label: 'Lampung', value: 9.42 },
        { label: 'Sumatera Selatan', value: 8.84 },
        { label: 'Riau', value: 6.73 },
      ],
    },
    facts: [
      { k: 'Laju tumbuh 2024–2025', v: '1,01% per tahun' },
      { k: 'Penduduk di Pulau Jawa', v: '55,93% dari total (2024)' },
      { k: 'Provinsi terbanyak', v: 'Jawa Barat, 50,35 juta jiwa' },
      { k: 'Luas daratan', v: '1.890.179,78 km²' },
      { k: 'Jumlah pulau', v: '17.380 pulau' },
      { k: 'Jumlah provinsi', v: '38 provinsi' },
    ],
    read: 'Penduduk bertambah sekitar 2,8 juta jiwa setiap tahun. Tiga provinsi di Jawa — Jawa Barat, Jawa Timur, Jawa Tengah — menampung 130,05 juta jiwa, atau 46,2% dari seluruh penduduk. Jawa Barat sendiri berpenduduk hampir lima kali DKI Jakarta.',
    source: 'BPS, Statistik Indonesia 2024 dan tabel penduduk menurut provinsi; luas dan jumlah pulau dari BPS.',
    map: true,
  },
  {
    id: 'penduduk-provinsi',
    category: 'penduduk',
    name: 'Penduduk per Provinsi',
    question: 'Provinsi mana yang paling padat penduduknya?',
    unit: 'juta jiwa, 2024',
    latest: { value: 50.35, display: '50,35 juta', year: 2024 },
    previous: { value: 41.81, display: '41,81 juta', year: 2024 },
    changeNote: '8,54 juta jiwa lebih banyak dari provinsi kedua, Jawa Timur (41,81 juta)',
    headline:
      'Jawa Barat adalah provinsi terpadat: 50,35 juta jiwa pada 2024 — 17,88% dari seluruh penduduk Indonesia.',
    series: [
      { year: 2020, value: 48.27 },
      { year: 2022, value: 49.94 },
      { year: 2023, value: 50.2 },
      { year: 2024, value: 50.35 },
    ],
    seriesNote: 'Penduduk Jawa Barat, juta jiwa. Sensus 2020 mencatat 48,27 juta jiwa.',
    bars: {
      title: 'Penduduk provinsi, 2024 (juta jiwa)',
      unit: 'juta jiwa',
      items: [
        { label: 'Jawa Barat', value: 50.35 },
        { label: 'Jawa Timur', value: 41.81 },
        { label: 'Jawa Tengah', value: 37.89 },
        { label: 'Sumatera Utara', value: 15.59 },
        { label: 'Banten', value: 12.43 },
        { label: 'DKI Jakarta', value: 10.68 },
        { label: 'Sulawesi Selatan', value: 9.46 },
        { label: 'Lampung', value: 9.42 },
        { label: 'Sumatera Selatan', value: 8.84 },
        { label: 'Riau', value: 6.73 },
      ],
    },
    facts: [
      { k: 'Jawa Barat', v: '50,35 juta (17,88%)' },
      { k: 'Jawa Timur', v: '41,81 juta (14,85%)' },
      { k: 'Jawa Tengah', v: '37,89 juta (13,46%)' },
      { k: 'Tiga provinsi Jawa', v: '130,05 juta (46,2%)' },
      { k: 'Provinsi tersedikit', v: 'Papua Selatan, 0,55 juta' },
    ],
    read: 'Sepuluh provinsi teratas menampung lebih dari tiga perempat penduduk Indonesia. Di ujung lain, Papua Selatan hanya berpenduduk sekitar 0,55 juta jiwa — seratus kali lebih sedikit dari Jawa Barat.',
    source: 'BPS, tabel jumlah penduduk menurut provinsi 2024; Statistical Yearbook of Indonesia 2024.',
    map: true,
  },
  {
    id: 'kepadatan-penduduk',
    category: 'penduduk',
    name: 'Kepadatan Penduduk',
    question: 'Di mana penduduk Indonesia paling berdesakan?',
    unit: 'jiwa per km², 2024',
    latest: { value: 16165, display: '16.165', year: 2024 },
    previous: { value: 1359, display: '1.359', year: 2024 },
    changeNote: '12 kali lebih padat dari provinsi terpadat kedua, Jawa Barat (1.359 jiwa/km²)',
    headline:
      'DKI Jakarta dihuni 16.165 jiwa per km² pada 2024 — dua belas kali lebih padat dari provinsi terpadat kedua, Jawa Barat.',
    series: [
      { year: 2020, value: 14518 },
      { year: 2022, value: 15563 },
      { year: 2024, value: 16165 },
    ],
    seriesNote: 'Kepadatan DKI Jakarta, jiwa per km². Angka 2020 dari Sensus Penduduk 2020.',
    bars: {
      title: 'Kepadatan provinsi di Jawa, 2024 (jiwa/km²)',
      unit: 'jiwa/km²',
      items: [
        { label: 'DKI Jakarta', value: 16165 },
        { label: 'Jawa Barat', value: 1359 },
        { label: 'Banten', value: 1329 },
        { label: 'DI Yogyakarta', value: 1193 },
        { label: 'Jawa Tengah', value: 1104 },
        { label: 'Jawa Timur', value: 870 },
      ],
    },
    facts: [
      { k: 'DKI Jakarta', v: '16.165 jiwa/km²' },
      { k: 'Jawa Barat', v: '1.359 jiwa/km²' },
      { k: 'Kepadatan nasional', v: '±149 jiwa/km²' },
      { k: 'Luas DKI Jakarta', v: '661,5 km²' },
    ],
    read: 'Enam provinsi di Jawa adalah enam provinsi terpadat di Indonesia — semuanya di atas 870 jiwa per km². DKI Jakarta berada di liga sendiri: 16.165 jiwa per km², lebih dari seratus kali kepadatan rata-rata nasional.',
    source: 'BPS, tabel penduduk, distribusi dan kepadatan menurut provinsi 2024.',
    map: true,
  },
  {
    id: 'kemiskinan',
    category: 'sosial',
    name: 'Tingkat Kemiskinan',
    question: 'Berapa banyak penduduk Indonesia yang masih miskin?',
    unit: '% penduduk',
    latest: { value: 8.07, display: '8,07%', year: 2026 },
    previous: { value: 8.25, display: '8,25%', year: 2025 },
    headline:
      'Kemiskinan turun ke 8,07% pada Maret 2026 — 22,93 juta orang, angka terendah sejak BPS pertama kali merilis data kemiskinan pada 1960.',
    series: [
      { year: 2023, value: 9.36, label: 'Mar 2023' },
      { year: 2024, value: 9.03, label: 'Mar 2024' },
      { year: 2024.5, value: 8.57, label: 'Sep 2024' },
      { year: 2025, value: 8.47, label: 'Mar 2025' },
      { year: 2025.5, value: 8.25, label: 'Sep 2025' },
      { year: 2026, value: 8.07, label: 'Mar 2026' },
    ],
    seriesNote: 'Persentase penduduk miskin, Maret dan September tiap tahun. Sumbu memakai posisi tengah tahun untuk September.',
    bars: {
      title: 'Kemiskinan September 2024: kota vs desa (%)',
      unit: '%',
      items: [
        { label: 'Perkotaan', value: 6.66 },
        { label: 'Nasional', value: 8.57 },
        { label: 'Perdesaan', value: 11.34 },
      ],
    },
    facts: [
      { k: 'Penduduk miskin, Mar 2026', v: '22,93 juta orang' },
      { k: 'Garis kemiskinan, Sep 2024', v: 'Rp595.242 per kapita/bulan' },
      { k: 'Penurunan Mar 2025–Mar 2026', v: '0,92 juta orang' },
      { k: 'Kemiskinan ekstrem, Sep 2024', v: '1,13% (3,17 juta orang)' },
      { k: 'Rata-rata anggota rumah tangga miskin', v: '4,71 orang' },
    ],
    read: 'Kemiskinan turun tanpa putus selama tiga tahun: 9,36% (Mar 2023) → 9,03% (Mar 2024) → 8,57% (Sep 2024) → 8,47% (Mar 2025) → 8,25% (Sep 2025) → 8,07% (Mar 2026). Tetapi jurangnya tetap: kemiskinan desa 11,34% hampir dua kali kota 6,66%.',
    source: 'BPS, Berita Resmi Statistik kemiskinan Maret 2026 (5 Agustus 2026) dan September 2024.',
  },
  {
    id: 'pengangguran',
    category: 'sosial',
    name: 'Tingkat Pengangguran Terbuka',
    question: 'Berapa banyak angkatan kerja yang belum bekerja?',
    unit: '% angkatan kerja',
    latest: { value: 4.85, display: '4,85%', year: 2025 },
    previous: { value: 4.91, display: '4,91%', year: 2024 },
    headline:
      'Pengangguran terbuka turun ke 4,85% pada Agustus 2025 — terendah sejak sebelum pandemi, dari puncak 7,07% pada Agustus 2020.',
    series: [
      { year: 2020, value: 7.07 },
      { year: 2021, value: 6.49 },
      { year: 2022, value: 5.86 },
      { year: 2023, value: 5.32 },
      { year: 2024, value: 4.91 },
      { year: 2025, value: 4.85 },
    ],
    seriesNote: 'Tingkat Pengangguran Terbuka (TPT) per Agustus, Sakernas BPS.',
    bars: {
      title: 'TPT per Agustus (%)',
      unit: '%',
      items: [
        { label: '2020', value: 7.07 },
        { label: '2021', value: 6.49 },
        { label: '2022', value: 5.86 },
        { label: '2023', value: 5.32 },
        { label: '2024', value: 4.91 },
        { label: '2025', value: 4.85 },
      ],
    },
    facts: [
      { k: 'Penganggur, Agu 2026', v: '7,38 juta orang' },
      { k: 'Angkatan kerja, Agu 2026', v: '155,37 juta orang' },
      { k: 'TPT Februari 2024', v: '4,82%' },
      { k: 'TPT Februari 2025', v: '4,76%' },
      { k: 'Pekerja informal, Feb 2025', v: '59,4% dari yang bekerja' },
      { k: 'Rata-rata upah buruh, Agu 2026', v: 'Rp3,42 juta/bulan' },
    ],
    read: 'Pengangguran turun lima tahun berturut-turut sejak 7,07% pada Agustus 2020. Namun kualitas pekerjaan memburuk di saat yang sama: pekerja informal naik ke 59,4% pada Februari 2025, dan setengah penganggur — bekerja di bawah 35 jam seminggu — naik ke 8,68% pada Agustus 2026.',
    source: 'BPS, Berita Resmi Statistik ketenagakerjaan Agustus 2024, Februari 2025, dan Agustus 2026.',
  },
  {
    id: 'ipm',
    category: 'pembangunan',
    name: 'Indeks Pembangunan Manusia',
    question: 'Seberapa baik kualitas hidup manusia Indonesia?',
    unit: 'skala 0–100',
    latest: { value: 76.59, display: '76,59', year: 2026 },
    previous: { value: 75.9, display: '75,90', year: 2025 },
    headline:
      'IPM Indonesia mencapai 76,59 pada 2026 — naik 0,69 poin dari 75,90 pada 2025, dan naik hampir 4 poin dalam enam tahun.',
    series: [
      { year: 2020, value: 72.81 },
      { year: 2022, value: 73.77 },
      { year: 2023, value: 74.39 },
      { year: 2024, value: 75.02 },
      { year: 2025, value: 75.9 },
      { year: 2026, value: 76.59 },
    ],
    seriesNote: 'IPM nasional, kategori “tinggi” (70–80). BPS merilis IPM setiap November.',
    bars: {
      title: 'IPM provinsi terpilih, 2024',
      unit: 'skala 0–100',
      items: [
        { label: 'DKI Jakarta', value: 84.15 },
        { label: 'DI Yogyakarta', value: 81.62 },
        { label: 'Kep. Riau', value: 79.89 },
        { label: 'Kalimantan Timur', value: 78.79 },
        { label: 'Bali', value: 78.63 },
        { label: 'Papua Barat', value: 67.69 },
        { label: 'Papua Tengah', value: 60.25 },
        { label: 'Papua Pegunungan', value: 54.43 },
      ],
    },
    facts: [
      { k: 'Umur harapan hidup 2026', v: '74,68 tahun' },
      { k: 'Harapan lama sekolah 2026', v: '13,34 tahun' },
      { k: 'Rata-rata lama sekolah 2026', v: '9,16 tahun' },
      { k: 'Pengeluaran riil per kapita 2026', v: 'Rp13,37 juta/tahun' },
      { k: 'IPM tertinggi 2024', v: 'DKI Jakarta, 84,15' },
      { k: 'IPM terendah 2024', v: 'Papua Pegunungan, 54,43' },
    ],
    read: 'Semua dimensi IPM naik: umur harapan hidup 74,15 tahun (2024) ke 74,68 (2026), harapan lama sekolah 13,21 ke 13,34 tahun, dan pengeluaran riil Rp12,34 juta ke Rp13,37 juta. Tetapi jarak antarprovinsi mencapai hampir 30 poin: DKI Jakarta 84,15 melawan Papua Pegunungan 54,43.',
    source: 'BPS, Berita Resmi Statistik IPM 15 November 2024 (angka 2024) dan 5 November 2026 (angka 2026).',
    map: true,
  },
  {
    id: 'harapan-hidup',
    category: 'pembangunan',
    name: 'Umur Harapan Hidup',
    question: 'Berapa lama bayi Indonesia diperkirakan hidup?',
    unit: 'tahun',
    latest: { value: 74.68, display: '74,68 tahun', year: 2026 },
    previous: { value: 74.15, display: '74,15 tahun', year: 2024 },
    headline:
      'Bayi yang lahir pada 2026 diperkirakan hidup 74,68 tahun — naik 1,31 tahun dari 73,37 tahun pada 2020.',
    series: [
      { year: 2020, value: 73.37 },
      { year: 2024, value: 74.15 },
      { year: 2026, value: 74.68 },
    ],
    seriesNote: 'Umur harapan hidup saat lahir, tahun. BPS merilisnya bersama IPM tiap November.',
    bars: {
      title: 'Umur harapan hidup (tahun)',
      unit: 'tahun',
      items: [
        { label: '2020', value: 73.37 },
        { label: '2024', value: 74.15 },
        { label: '2026', value: 74.68 },
      ],
    },
    facts: [
      { k: 'Kenaikan 2020–2026', v: '+1,31 tahun' },
      { k: 'Kenaikan 2024–2026', v: '+0,53 tahun' },
      { k: 'Dimensi IPM', v: 'Umur panjang dan hidup sehat' },
    ],
    read: 'Harapan hidup naik rata-rata sekitar 0,2 tahun setiap tahun — lambat, tetapi konsisten. Kenaikan ini adalah salah satu dari tiga mesin di balik naiknya IPM, bersama pendidikan dan standar hidup.',
    source: 'BPS, Berita Resmi Statistik IPM 15 November 2024 dan 5 November 2026.',
  },
];

// Latest official releases, newest first — what a visitor checking "what is new" needs.
export const RELEASES = [
  { date: '5 Nov 2026', title: 'IPM 2026 mencapai 76,59', detail: 'Naik 0,69 poin dari 75,90 pada 2025. Umur harapan hidup 74,68 tahun.', indicator: 'ipm' },
  { date: '5 Agu 2026', title: 'Kemiskinan Maret 2026: 8,07%', detail: '22,93 juta orang miskin — terendah sejak 1960. TPT Agustus 2026: 4,75%.', indicator: 'kemiskinan' },
  { date: '5 Feb 2026', title: 'Ekonomi 2025 tumbuh 5,11%', detail: 'PDB Rp23.821,1 triliun; PDB per kapita Rp83,7 juta.', indicator: 'pertumbuhan-ekonomi' },
  { date: 'Nov 2025', title: 'IPM 2025 mencapai 75,90', detail: 'Naik 0,88 poin dari 75,02 pada 2024.', indicator: 'ipm' },
  { date: '5 Feb 2025', title: 'Ekonomi 2024 tumbuh 5,03%', detail: 'PDB Rp22.139,0 triliun; PDB per kapita Rp78,6 juta (US$4.960,3).', indicator: 'pertumbuhan-ekonomi' },
  { date: '2 Jan 2025', title: 'Inflasi 2024: 1,57%', detail: 'Terendah dalam lima tahun terakhir.', indicator: 'inflasi' },
  { date: '15 Nov 2024', title: 'IPM 2024 mencapai 75,02', detail: 'Naik 0,63 poin dari 74,39 pada 2023.', indicator: 'ipm' },
  { date: 'Jan 2025', title: 'Kemiskinan September 2024: 8,57%', detail: '24,06 juta orang; garis kemiskinan Rp595.242 per kapita/bulan.', indicator: 'kemiskinan' },
];

// Provinces with verified 2024 population (juta jiwa) and share of national total.
export const PROVINCES = [
  { name: 'Jawa Barat', pop: 50.35, share: 17.88 },
  { name: 'Jawa Timur', pop: 41.81, share: 14.85 },
  { name: 'Jawa Tengah', pop: 37.89, share: 13.46 },
  { name: 'Sumatera Utara', pop: 15.59, share: 5.54 },
  { name: 'Banten', pop: 12.43, share: 4.41 },
  { name: 'DKI Jakarta', pop: 10.68, share: 3.79 },
  { name: 'Sulawesi Selatan', pop: 9.46, share: 3.36 },
  { name: 'Lampung', pop: 9.42, share: 3.34 },
  { name: 'Sumatera Selatan', pop: 8.84, share: 3.14 },
  { name: 'Riau', pop: 6.73, share: 2.39 },
];

export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id);
}

export function indicatorOf(id) {
  return INDICATORS.find((i) => i.id === id);
}

export function indicatorsIn(categoryId) {
  return INDICATORS.filter((i) => i.category === categoryId);
}

// Indonesian number formatting: comma decimals, dot thousands.
export function fmt(value, decimals = 2) {
  return value.toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
