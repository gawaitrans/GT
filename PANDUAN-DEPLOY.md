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
   - Buka menu **Publish & Keamanan** → klik **Download `site-config.json`**.
   - Ganti file `data/site-config.json` di Vercel / LinkyHost Anda lalu redeploy.

## Catatan Penting (Sinkronisasi & Keamanan)
- Karena ini versi static-hosting (tanpa server/database), data pesanan dan PIN hanya tersimpan secara lokal di browser/file konfigurasi.
- Jika suatu saat Anda ingin **sinkronisasi cloud real-time otomatis** (ubah harga dari HP pemilik langsung tampil di semua HP penumpang tanpa upload ulang file) + login pemilik aman, proyek ini dapat dihubungkan ke backend cloud (mis. Supabase/Neon dengan autentikasi) atau Firebase Authentication & Cloud Firestore.

## Hosting Selain Vercel

- Clean URL `/admin`, `/owner`, `/pemilik` diatur oleh `vercel.json` dan hanya berlaku di Vercel. Di hosting statis lain (Netlify, cPanel, GitHub Pages) buka dashboard pemilik lewat `/admin.html`.
- Tidak ada build step: cukup unggah seluruh isi repositori ke hosting (pastikan HTTPS aktif agar PWA bisa dipasang).
- Setelah mengganti `data/site-config.json`, unggah ulang file tersebut (atau deploy ulang) agar semua pengunjung mendapat data baru.

## Dokumentasi Lain

- [README.md](README.md) — ringkasan fitur, struktur repo, dan cara memakai template.
- [docs/MENGUBAH-KONTEN.md](docs/MENGUBAH-KONTEN.md) — cara mengubah & menambah konten lewat dashboard atau JSON.
- [docs/MENAMBAH-FITUR.md](docs/MENAMBAH-FITUR.md) — panduan developer: arsitektur, resep fitur baru, ganti tema/logo.
- [docs/CHECKLIST-TEMPLATE.md](docs/CHECKLIST-TEMPLATE.md) — checklist memulai proyek baru dari template.
- Validasi sebelum deploy: `node scripts/validate-config.mjs`.
