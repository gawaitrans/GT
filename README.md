# GawaiTrans — Template Aplikasi Travel, Charter, Kargo & Wisata

Template aplikasi web statis & PWA untuk bisnis jasa transportasi: travel reguler, taxi/charter, pengiriman barang, paket wisata, dan booking hotel. Satu repositori berisi **dua aplikasi** yang berbagi satu sumber data:

| Aplikasi | URL | File | Isi |
| --- | --- | --- | --- |
| **Dashboard Penumpang** | `/` | `index.html` | Travel reguler (pilih kursi 1–6), charter/drop off, kirim barang + estimasi ongkir + resi, paket wisata, hotel & promo, lacak tiket/resi, ulasan |
| **Dashboard Pemilik** | `/admin` · `/owner` · `/pemilik` | `admin.html` | Brand, hero & WhatsApp, rute & harga, jadwal, status kursi, kargo & charter, paket wisata, hotel & promo, pesanan, info & ulasan, PIN, publish & backup — **PIN awal `1234`** |

Tanpa framework, tanpa `npm install`, tanpa build step, tanpa database. Semua konten dan harga diatur dari satu file JSON (`data/site-config.json`) atau langsung lewat dashboard pemilik.

**Demo:** https://gawaitrans.vercel.app

## Cara Memakai Template Ini

1. Klik **Use this template → Create a new repository** di https://github.com/gawaitrans/GT (atau buka langsung https://github.com/gawaitrans/GT/generate).
2. Clone repositori baru Anda.
3. Ikuti [docs/CHECKLIST-TEMPLATE.md](docs/CHECKLIST-TEMPLATE.md) — ganti brand, nomor WhatsApp, PIN, logo/ikon, dan data contoh.
4. Deploy — lihat [PANDUAN-DEPLOY.md](PANDUAN-DEPLOY.md) (Vercel: import repo, Framework Preset **Other**, tanpa build command).

## Fitur

- **Dua PWA terpisah** — penumpang memasang aplikasi `GawaiTrans`, pemilik memasang aplikasi `GT Owner` dengan ikon & manifest sendiri.
- **Dashboard pemilik tanpa coding** — tambah/ubah/hapus rute, jadwal, kargo, charter, paket wisata, hotel, promo, info, PIN; upload logo; moderasi ulasan; kelola pesanan.
- **Satu sumber data** — perubahan di dashboard langsung tampil di dashboard penumpang pada browser yang sama, lalu diterbitkan ke semua pengunjung dengan mengunggah `site-config.json`.
- **Pemesanan via WhatsApp** — setiap pemesanan menghasilkan Nomor Tiket (`GT-TKT-...`) / Nomor Resi (`GT-RESI-...`) dan pesan WhatsApp siap kirim ke admin.
- **Lacak tiket & resi**, estimasi ongkir kargo otomatis, denah kursi interaktif, ulasan pelanggan.
- **Offline-ready** — service worker, halaman offline, manifest PWA, ikon lengkap.
- **Siap dikembangkan** — validator konfigurasi, GitHub Actions CI, dokumentasi arsitektur dan resep menambah fitur.

## Mengubah & Menambah Konten

Dua cara, keduanya memakai struktur data yang sama:

1. **Dashboard Pemilik** — buka `/admin`, masuk dengan PIN, edit atau klik **+ Tambah ...**, lalu **Publish & Keamanan → Download site-config.json** untuk menerbitkan ke semua pengunjung.
2. **Edit langsung `data/site-config.json`** — ubah nilai/tambah item, perbarui `meta.updatedAt`, jalankan validator, commit & push.

| Yang ingin dilakukan | Panduan |
| --- | --- |
| Ubah harga, rute, jadwal, kursi | [docs/MENGUBAH-KONTEN.md](docs/MENGUBAH-KONTEN.md#cara-a--lewat-dashboard-pemilik-disarankan) |
| Tambah rute / paket wisata / hotel / kargo / charter / ulasan | [docs/MENGUBAH-KONTEN.md](docs/MENGUBAH-KONTEN.md#contoh-menambah-item-baru) |
| Paham cara kerja sinkronisasi data | [docs/MENGUBAH-KONTEN.md](docs/MENGUBAH-KONTEN.md#cara-kerja-sinkronisasi-data) |
| Referensi semua field JSON | [docs/MENGUBAH-KONTEN.md](docs/MENGUBAH-KONTEN.md#referensi-field-datasite-configjson) |
| Tambah halaman atau fitur baru di kode | [docs/MENAMBAH-FITUR.md](docs/MENAMBAH-FITUR.md) |
| Ganti tema warna, logo, ikon PWA, nama aplikasi | [docs/MENAMBAH-FITUR.md](docs/MENAMBAH-FITUR.md#resep-4--mengubah-tema-warna) |
| Mulai proyek baru dari template | [docs/CHECKLIST-TEMPLATE.md](docs/CHECKLIST-TEMPLATE.md) |
| Deploy & pasang PWA | [PANDUAN-DEPLOY.md](PANDUAN-DEPLOY.md) |

## Struktur Repositori

```
├── index.html              # Dashboard penumpang (PWA)
├── admin.html              # Dashboard pemilik (PWA)
├── config.js               # State, sinkronisasi & helper PWA (window.GawaiTrans)
├── data/
│   └── site-config.json    # Seluruh konten: brand, rute, kargo, wisata, hotel, promo, info
├── assets/                 # Logo + ikon PWA penumpang & pemilik
├── manifest.json           # Manifest PWA penumpang
├── manifest-admin.json     # Manifest PWA pemilik
├── sw.js                   # Service Worker (cache offline)
├── offline.html            # Halaman offline
├── vercel.json             # Clean URL (/admin, /owner, /pemilik) & header cache
├── scripts/
│   └── validate-config.mjs # Validator JSON konfigurasi & aset PWA
├── .github/workflows/
│   └── validate.yml        # CI: validator dijalankan tiap push & pull request
├── docs/
│   ├── MENGUBAH-KONTEN.md  # Panduan non-teknis: edit & tambah konten
│   ├── MENAMBAH-FITUR.md   # Panduan developer: arsitektur & resep fitur baru
│   └── CHECKLIST-TEMPLATE.md
├── PANDUAN-DEPLOY.md
└── README.md
```

## Kustomisasi Cepat

| Yang ingin diganti | Ubah di |
| --- | --- |
| Nama brand, hero, footer, nomor WhatsApp | Dashboard `/admin` → **Brand, Hero & WA**, atau `brand` di `data/site-config.json` |
| Rute, jadwal, status kursi | Dashboard → **Rute, Harga & Kursi**, atau `routes`, `departures`, `bookedSeats` |
| Kargo & charter | Dashboard → **Tarif Kargo & Charter**, atau `cargoRates`, `charterOptions` |
| Paket wisata, hotel, promo | Dashboard → **Paket Wisata**, **Hotel & Promo**, atau `tours`, `hotels`, `affiliate` |
| PIN pemilik | Dashboard → **Publish & Keamanan**, atau `auth.adminPin` |
| Logo & ikon PWA | `assets/` + `manifest.json` / `manifest-admin.json` (lihat [docs/MENAMBAH-FITUR.md](docs/MENAMBAH-FITUR.md#resep-5--mengganti-logo-ikon-pwa--identitas-aplikasi)) |
| Warna utama | Kelas `red-600`/`red-700` + `.hero-gradient` di `index.html` & `admin.html`, `theme_color` manifest ([docs/MENAMBAH-FITUR.md](docs/MENAMBAH-FITUR.md#resep-4--mengubah-tema-warna)) |
| Judul tab & deskripsi | `<title>` dan `<meta name="description">` di `index.html` & `admin.html` |
| URL bersih `/admin` | `vercel.json` (rewrite `owner`/`pemilik` → `admin`) |

## Validasi Sebelum Push

```bash
node scripts/validate-config.mjs
```

Skrip ini memeriksa `data/site-config.json` (field wajib, tipe data, ID unik, link affiliate, kursi, ulasan, dst.), file manifest PWA, ikon, daftar `CORE_ASSETS` di `sw.js`, dan file wajib. Butuh Node.js 18+ tanpa dependensi tambahan. Workflow GitHub Actions `.github/workflows/validate.yml` menjalankan pemeriksaan yang sama pada setiap push ke `main` dan pull request.

## Deploy

Repositori ini terhubung ke proyek Vercel **gawaitrans** (branch produksi: `main`); setiap push ke `main` otomatis deploy ke https://gawaitrans.vercel.app. Untuk proyek baru dari template: import repo di Vercel → Framework Preset **Other**, tanpa build command → Deploy. Detail di [PANDUAN-DEPLOY.md](PANDUAN-DEPLOY.md).

## Keamanan & Batasan Hosting Statis (Penting)

- **PIN pemilik bukan autentikasi server.** PIN, pengaturan, dan data pesanan tersimpan di browser (localStorage) atau di file JSON publik. Siapa pun yang membuka `data/site-config.json` bisa melihat isinya; jangan pernah menaruh data pelanggan, API key, atau rahasia lain di sana.
- **Pesanan/ulasan dari penumpang** tersimpan di perangkat penumpang dan dikirim ke admin lewat WhatsApp. Dashboard pemilik di perangkat lain tidak menerima pesanan tersebut; salinan di dashboard pemilik hanya berasal dari browser yang sama.
- **Download site-config.json** dari dashboard otomatis mengosongkan `orders`; gunakan **Download Backup Lengkap** untuk cadangan yang menyertakan pesanan.
- **Sinkronisasi harga ke semua perangkat** terjadi setelah `data/site-config.json` baru di-deploy. Pengunjung yang punya data lokal lebih baru akan memakai data lokalnya sampai `meta.updatedAt` file JSON terbaru lebih besar.
- Untuk login aman dan sinkronisasi cloud multi-perangkat, tambahkan backend (mis. Supabase/Neon + autentikasi) — lihat [docs/MENAMBAH-FITUR.md](docs/MENAMBAH-FITUR.md#resep-7--sinkronisasi-cloud-opsional).
