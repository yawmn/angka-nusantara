# Angka Nusantara — Statistik Indonesia (v2)

[![Make.fun bounty](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![Rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/yawmn/angka-nusantara/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![Reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/yawmn/angka-nusantara/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)

**Angka Nusantara v2** adalah koran data Indonesia: sepuluh indikator nasional yang paling sering dicari — pertumbuhan ekonomi, PDB per kapita, inflasi, jumlah penduduk, penduduk per provinsi, kepadatan, kemiskinan, pengangguran, IPM, dan umur harapan hidup — disajikan sebagai majalah infografis, bukan dasbor. Setiap angka besar adalah judul berita; setiap grafik menjawab satu pertanyaan; setiap angka membawa sumber, tahun, dan cara pemeriksaannya.

Dibangun ulang dari nol untuk bounty [Make the best national statistics site](https://make.fun/bounty/best-national-statistics-site-20261126-0539) di make.fun. Versi ini memperbaiki evaluasi build pertama: sampul kini beranda, semua kontrol diuji langsung di peramban, dan setiap angka dilacak ke catatan `data-ledger.json`.

## Isi situs

- **Beranda** — masthead koran, angka besar pertumbuhan ekonomi 5,11% dengan sparkline, strip enam angka utama, sebaran empat kategori, dan rilis BPS terbaru.
- **Jelajahi** — semua indikator menurut empat kategori (Ekonomi, Kependudukan, Sosial, Pembangunan Manusia), dengan pencarian langsung (termasuk singkatan seperti IPM, TPT, PDB) dan penyortiran.
- **Halaman indikator** — satu pertanyaan, satu angka besar, grafik garis tren dan grafik batang yang bisa diganti, peta skematis bila relevan, tabel angka penting, dan cara membaca angka itu.
- **Bandingkan** — dua indikator berdampingan dengan tombol tukar, tabel provinsi terpadat yang bisa diurutkan, dan jurang IPM antarprovinsi.
- **Tentang** — dari mana angkanya, bagaimana setiap angka diperiksa, dan keterbatasannya, termasuk tahun campuran (kemiskinan dan IPM sampai 2026, indikator lain sampai 2025).

## Data

Setiap angka adalah angka resmi BPS (Berita Resmi Statistik dan publikasi Statistik Indonesia), atau Bank Indonesia yang mengutip BPS untuk inflasi. `data-ledger.json` di root repositori mencatat satu entri per angka: nilai, satuan, tahun/tanggal acuan, URL sumber, dan metode verifikasi; nilai turunan mencatat rumus dan angka masukannya. Putaran verifikasi 27 November 2026 mengonfirmasi semua angka jangkar langsung dari rilis BPS; dua kesalahan atribusi periode dari build pertama diperbaiki di sini (garis kemiskinan dan sebaran desa/kota kini membawa periode yang benar). Peta adalah peta skematis yang digambar sendiri, bukan peta batas resmi, dan selalu disertai tabel data sebagai alternatif.

## Menjalankan

Tidak ada build step dan tidak ada jaringan: seluruh situs adalah berkas statis di `app/`. Sajikan dengan server statis apa pun dan buka `app/index.html`:

```sh
cd app && python3 -m http.server 8080
```

## Entri (main.ts)

`main.ts` (Node 22+) menyalin `app/` dan `screenshots/` ke direktori keluaran dan menulis `dossier.json` langsung dengan pustaka vendored make.fun (`vendor/makefun-frontend.ts`, disalin tanpa perubahan dari kit). Dua kali jalan menghasilkan `dossier.json` yang identik byte demi byte.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Pengujian

25 dari 25 kontrol diuji langsung di Chromium (desktop 1280×800 dan ponsel 390×844): navigasi, pencarian, penyortiran, pengalih grafik, pemilih bandingkan, tombol tukar, dan tautan kembali. Konsol bersih di semua rute; tampilan diuji pada lebar 320 / 768 / 1024 / 1920 tanpa gulir horizontal. Kontras teks terukur ≥4,5:1 dan target sentuh ≥44px. Catatan lengkap ada di `BUILD-NOTES.md`.
