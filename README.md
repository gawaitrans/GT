.md# GawaiTrans

Aplikasi web statis GawaiTrans (Travel • Taxi • Charter • Wisata & Kargo) untuk Pontianak dan sekitarnya, berisi dua PWA terpisah:

- `/` — Dashboard Penumpang (`index.html`)
- `/admin` — Dashboard Pemilik / Owner (`admin.html`, PIN awal `1234`)

## Isi Repositori

- `index.html` — Dashboard penumpang
- `admin.html` — Dashboard pemilik
- `config.js` — Sinkronisasi real-time (`localStorage` + `BroadcastChannel`) dan helper PWA
- `data/site-config.json` — Data harga, rute, jadwal, kargo, charter, wisata, hotel, promo & info
- `manifest.json`, `manifest-admin.json` — Manifest PWA penumpang dan pemilik
- `sw.js`, `offline.html` — Service Worker dan halaman offline
- `assets/` — Logo dan ikon PWA
- `vercel.json` — Clean URL (`/admin`, `/owner`, `/pemilik` → `admin.html`), header cache PWA, dan trailing slash
- `api/site-config.js`, `api/owner-pin.js` — Serverless Function untuk menerbitkan dan membaca data produksi (Vercel Blob)
- `package.json` — Dependensi Serverless Function (`@vercel/blob`)
- `PANDUAN-DEPLOY.md` — Panduan pemasangan PWA dan cara mengubah konten

## Deploy Produksi

Repositori ini terhubung ke proyek Vercel **gawaitrans** (branch produksi: `main`). Setiap push ke `main` otomatis melakukan deploy ke produksi di https://gawaitrans.vercel.app.

## Sinkron Produksi Otomatis

Di Vercel, perubahan yang dilakukan di Dashboard Pemilik (`/admin`) **otomatis diterbitkan ke produksi** tanpa unggah file manual:

- Setiap perubahan dikirim ke `POST /api/site-config` (header `x-owner-pin`) dan disimpan di Vercel Blob privat (`site-config.json`). Data sensitif seperti `auth` dan daftar `orders` tidak ikut disimpan di cloud.
- Semua perangkat pelanggan mengambil konfigurasi terbaru dari `GET /api/site-config`, dengan cadangan `data/site-config.json` bila API belum aktif.
- Wajib ada environment variable **`OWNER_PIN`** (minimal 4 karakter) di proyek Vercel. PIN ini sekaligus menjadi PIN masuk Dashboard Pemilik saat sinkron produksi aktif.
- `BLOB_READ_WRITE_TOKEN` diisi otomatis saat integrasi **Blob** terhubung ke proyek Vercel.
- Di hosting statis lain (tanpa Vercel), aplikasi tetap berjalan dan menerbitkan lewat unduhan `site-config.json` seperti biasa.
