# Panduan Aplikasi GawaiTrans (Dual PWA: Penumpang & Pemilik)

Paket ini berisi **2 dashboard PWA terpisah** yang siap dipasang di HP Android / iPhone / Laptop dan siap di-deploy ke **Vercel** atau **LinkyHost**.

## Daftar File Penting
- `index.html` — **Dashboard Penumpang** (bersih, tanpa tombol admin, siap dibagikan ke pelanggan)
- `admin.html` — **Dashboard Pemilik / Owner** (akses `/admin` atau `admin.html`, PIN awal: `1234`)
- `config.js` — Modul sinkronisasi real-time (`localStorage` + `BroadcastChannel`) & helper PWA
- `data/site-config.json` — Pusat data harga, rute, jadwal, kargo, charter, wisata, hotel, promo & info
- `manifest.json` — Manifest PWA Penumpang (**GawaiTrans**)
- `manifest-admin.json` — Manifest PWA Pemilik (**GT Owner**)
- `sw.js` & `offline.html` — Service Worker & halaman offline
- `assets/` — Logo dan ikon PWA (Penumpang & Owner)
- `vercel.json` — Konfigurasi clean URL (`/admin`, `/owner`, `/pemilik` → `admin.html`) & header PWA
- `api/site-config.js`, `api/owner-pin.js` — Serverless Function sinkron produksi (Vercel Blob)
- `package.json` — Dependensi Serverless Function (`@vercel/blob`)

## Cara Pasang Jadi Aplikasi (Install PWA)
1. **Deploy** seluruh isi folder ini ke **Vercel** atau **LinkyHost** (wajib HTTPS agar PWA aktif).
2. **Aplikasi Penumpang** (`https://domain-anda.com/`):
   - Android / Laptop (Chrome/Edge): klik tombol **Install App** di bar atas atau menu browser `⋮` → **Tambahkan ke layar utama**.
   - iPhone (Safari): ketuk tombol **Bagikan (Share)** → **Tambah ke Layar Utama**.
3. **Aplikasi Pemilik** (`https://domain-anda.com/admin`):
   - Buka halaman `/admin`, masuk dengan PIN awal **`1234`**.
   - Klik **Install Owner App** (ikon aplikasi berlabel **OWNER** terpisah dari app penumpang!).

## Cara Mengubah Harga & Isi Website
1. Buka **Dashboard Pemilik** (`/admin`) dan ubah harga rute, jam keberangkatan, tarif kargo, opsi charter, paket wisata, rekomendasi hotel, banner promo Traveloka, logo, nomor WhatsApp, halaman info, status kursi, atau pesanan.
2. Di browser/perangkat yang sama, perubahan **langsung tampil real-time** di Dashboard Penumpang.
3. Agar perubahan tampil di **semua HP penumpang di internet**:
   - **Di Vercel (otomatis):** perubahan langsung diterbitkan ke produksi lewat Serverless Function `api/site-config.js` dan disimpan di Vercel Blob. Tidak perlu unduh/unggah file.
   - **Di hosting statis lain:** buka menu **Publish & Keamanan** → klik **Download `site-config.json`**, lalu ganti file `data/site-config.json` dan redeploy.

## Sinkron Produksi Otomatis (Vercel)
1. Pastikan integrasi **Blob** aktif di proyek Vercel (environment variable `BLOB_READ_WRITE_TOKEN` terisi otomatis).
2. Tambahkan environment variable **`OWNER_PIN`** berisi PIN pemilik pilihan Anda (minimal 4 karakter) di pengaturan proyek Vercel, lalu deploy ulang.
3. Masuk Dashboard Pemilik dengan PIN tersebut. Setiap perubahan (harga, rute, jadwal, konten, dsb.) otomatis diterbitkan ke produksi; status tampil di bagian **Publish & Keamanan**.
4. Tombol **Download site-config.json** tetap tersedia sebagai cadangan/manual, dan tombol reset di **Publish & Keamanan** mengembalikan data produksi ke `data/site-config.json`.

## Catatan Penting (Sinkronisasi & Keamanan)
- Saat sinkron produksi aktif, PIN yang dipakai untuk masuk dan menerbitkan perubahan adalah `OWNER_PIN` di Vercel. Data yang disimpan di cloud tidak memuat `auth` maupun daftar pesanan pelanggan.
- Tanpa `OWNER_PIN`/Blob (hosting statis), data pesanan dan PIN hanya tersimpan secara lokal di browser/file konfigurasi, dan penerbitan dilakukan lewat `site-config.json`.
