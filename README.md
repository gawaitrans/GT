# GawaiTrans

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
- `PANDUAN-DEPLOY.md` — Panduan pemasangan PWA dan cara mengubah konten

## Deploy Produksi

Repositori ini terhubung ke proyek Vercel **gawaitrans** (branch produksi: `main`). Setiap push ke `main` otomatis melakukan deploy ke produksi di https://gawaitrans.vercel.app.
