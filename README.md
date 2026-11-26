# Angka Nusantara — Statistik Indonesia

[![Make.fun bounty](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![Rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/yawmn/angka-nusantara/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![Reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/yawmn/angka-nusantara/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)

**Angka Nusantara** adalah situs statistik nasional Indonesia yang berjalan luring dari berkas statis: sepuluh indikator yang paling sering dicari — pertumbuhan ekonomi, PDB per kapita, inflasi, jumlah penduduk, penduduk per provinsi, kepadatan, kemiskinan, pengangguran, IPM, dan umur harapan hidup — lengkap dengan grafik garis, grafik batang, dan peta skematis, semuanya dari angka resmi Badan Pusat Statistik (BPS) dengan sumber dan tahun yang disebut di setiap halaman.

Dibuat untuk bounty [Make the best national statistics site](https://make.fun/bounty/best-national-statistics-site-20261126-0539) di make.fun.

## Isi situs

- **Beranda** — enam angka utama hari ini (dengan sparkline dan perubahan dari periode sebelumnya), grafik pertumbuhan ekonomi, peta sebaran penduduk, dan rilis BPS terbaru.
- **Jelajahi** — semua indikator menurut empat kategori (Ekonomi, Kependudukan, Sosial, Pembangunan Manusia), dengan pencarian.
- **Halaman indikator** — satu pertanyaan, satu angka besar, grafik garis tren, grafik batang, peta bila relevan, tabel angka penting, dan cara membaca angka itu.
- **Bandingkan** — dua indikator berdampingan, tabel provinsi terpadat yang bisa diurutkan, dan jurang IPM antarprovinsi.
- **Tentang** — dari mana angkanya, bagaimana setiap angka diperiksa, dan keterbatasannya.

## Data

Setiap angka adalah angka resmi BPS (Berita Resmi Statistik dan publikasi Statistik Indonesia), diverifikasi pada 26 November 2026. Deret waktu hanya memuat tahun yang benar-benar dirilis BPS — tahun yang tidak ditemukan rilisnya tidak diisi. Peta adalah peta skematis yang digambar sendiri, bukan peta batas resmi.

## Menjalankan

Tidak ada build step. Sajikan `app/` dengan server statis apa pun dan buka `app/index.html`:

```sh
cd app && python3 -m http.server 8080
```

Situs bekerja tanpa jaringan: seluruh isi sudah ada di dalam berkasnya.

## Entri make.fun

- `main.ts` (Node 22) menyalin `app/` dan `screenshots/` ke `/output` dan menulis `/output/dossier.json` dengan pustaka `vendor/makefun-frontend.ts` dari kit (disalin tanpa perubahan).
- `screenshots/` berisi 4 tangkapan layar asli dari kode situs ini: halaman detail penduduk, beranda, halaman bandingkan, dan tampilan HP.

## Lisensi

MIT — lihat [LICENSE](LICENSE).
