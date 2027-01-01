# Menambah Fitur & Mengubah Tampilan (Panduan Developer)

Panduan ini untuk pengembang yang ingin menambah halaman, data baru, atau mengubah tema aplikasi. Aplikasi sengaja dibuat **tanpa framework dan tanpa build step**: HTML + Tailwind CDN + satu file `config.js`.

## Arsitektur Singkat

```
data/site-config.json ──┐
                        ├─▶ config.js  GawaiTrans.loadState()
FALLBACK_STATE ─────────┘        │  normalizeState() mengisi field yang hilang
                                 ▼
                    appState (objek state tunggal)
                     │                        │
                     ▼                        ▼
   index.html (penumpang)          admin.html (pemilik)
   renderEverything()              populateAllForms()
   switchMainPage()                switchOwnerTab()
   persistOrdersState()            persistAndSync()
```

- **`config.js`** — satu-satunya modul bersama, diekspor sebagai global `window.GawaiTrans`:
  - Data & state: `FALLBACK_STATE`, `normalizeState(raw)`, `loadState()`, `saveState(state, origin)`, `clearLocalState()`, `onExternalStateChange(cb)`
  - Helper: `escapeHtml`, `sanitizeUrl`, `formatWaNumber`, `formatWaDisplay`, `formatRupiah`, `deepClone`
  - UI/PWA: `showToast(message, variant)`, `initPwa(options)`, `initDialogLightDismissFallback()`, `downloadFile(filename, content, mimeType)`
  - Konstanta: `STORAGE_KEY` (`gawaitrans_full_state_v2`), `PROFILE_KEY` (`gawaitrans_passenger_profile`)
- **`admin.html`** — dashboard pemilik:
  - Tab didefinisikan di `TAB_TITLES`, tombol sidebar `data-otab="..."`, tab mobile `data-otab="..."`, panel `<section id="opanel-<tab>" class="opanel hidden">`
  - `switchOwnerTab(tab)` menampilkan panel; `populateAllForms()` mengisi semua form & memanggil semua `render*List()`
  - Pola CRUD: `renderXxxList()`, `addXxx()`, `updateXxx()`, `deleteXxx()` — semua perubahan memanggil `persistAndSync('pesan toast')`
  - `downloadSiteConfigJson()` mengosongkan `orders`; `downloadFullBackupJson()` menyimpan semuanya
- **`index.html`** — dashboard penumpang:
  - Halaman berupa `<section id="page-<id>" class="main-page hidden">` untuk `travel`, `cargo`, `wisata`, `hotel`, `tracking`, `info`
  - `switchMainPage(pageId)` memvalidasi daftar halaman di `const valid = [...]` dan mengatur kelas aktif tombol `.nav-pill` (desktop) / `.nav-pill-mob` (mobile)
  - `renderEverything()` merender seluruh konten dari `appState`; dipanggil saat init dan setiap state berubah
  - Deep link hash (`#travel`, `#cargo`, ...) ditangani di blok init paling bawah
- **`sw.js`** — service worker: `CACHE_NAME`, daftar `CORE_ASSETS`, network-first untuk navigasi & `site-config.json`, cache-first untuk aset statis.

## Resep 1 — Menambah Field Pengaturan Baru

Contoh: menambah `brand.tagline`.

1. **`config.js` → `FALLBACK_STATE.brand`** tambahkan nilai bawaan:
   ```js
   tagline: 'Mitra perjalanan Anda',
   ```
   (`normalizeState` sudah menggabungkan `brand` dengan `base.brand`, jadi field baru otomatis punya default.)
2. **`admin.html` → panel Brand** tambahkan input dengan `id` unik, lalu:
   - di `populateAllForms()`: `document.getElementById('adm-brand-tagline').value = appState.brand.tagline || '';`
   - di `saveBrandSettings()`: `tagline: document.getElementById('adm-brand-tagline').value.trim(),`
3. **`index.html`** tambahkan elemen markup (mis. `<span id="brand-tagline"></span>`), lalu di `renderEverything()`:
   ```js
   document.getElementById('brand-tagline').textContent = appState.brand.tagline || '';
   ```
4. **`data/site-config.json`** tambahkan `"tagline": "..."` di objek `brand` (opsional karena ada fallback).
5. Jika field wajib, tambahkan pemeriksaannya di `scripts/validate-config.mjs` (`validateConfig`).
6. Jalankan `node scripts/validate-config.mjs` dan uji di browser.

## Resep 2 — Menambah Koleksi Data Baru

Contoh: koleksi `vehicles` (daftar armada).

1. **`config.js`**
   - Tambahkan ke `FALLBACK_STATE`:
     ```js
     vehicles: [
         { id: 1, name: 'Innova Reborn', seats: 6, price: 350000 }
     ],
     ```
   - Tambahkan ke `normalizeState(raw)` (di objek `merged`):
     ```js
     vehicles: Array.isArray(raw.vehicles) ? raw.vehicles : base.vehicles,
     ```
2. **`admin.html`**
   - Tambahkan tombol tab di sidebar (`.otab-desk`, `data-otab="vehicles"`, `onclick="switchOwnerTab('vehicles')"`) dan tab mobile (`.otab-mob`, atribut sama).
   - Tambahkan entri di `TAB_TITLES`: `vehicles: 'Kelola Armada',`
   - Tambahkan panel:
     ```html
     <section id="opanel-vehicles" class="opanel hidden space-y-5">
         <!-- form tambah + <div id="admin-vehicles-list"></div> -->
     </section>
     ```
   - Buat `renderVehiclesList()`, `addVehicle()`, `deleteVehicle(idx)` mengikuti pola `renderHotelsList()` / `addHotel()`. Setiap perubahan memanggil `persistAndSync('...')`; id baru memakai `Date.now()`.
   - Panggil `renderVehiclesList()` di dalam `populateAllForms()`.
3. **`index.html`** — tampilkan datanya (di halaman yang sudah ada, atau buat halaman baru dengan Resep 3):
   ```js
   function renderVehicles() {
       const esc = GT.escapeHtml;
       document.getElementById('vehicles-grid').innerHTML = appState.vehicles.map(v => `
           <article class="bg-white rounded-2xl border border-slate-200 p-5">
               <h3 class="font-extrabold text-slate-900">${esc(v.name)}</h3>
               <p class="text-xs text-slate-500">${esc(v.seats)} kursi • ${GT.formatRupiah(v.price)}</p>
           </article>
       `).join('');
   }
   ```
   Panggil `renderVehicles()` di dalam `renderEverything()`.
4. **`data/site-config.json`** tambahkan array `vehicles`.
5. **`scripts/validate-config.mjs`** tambahkan validasi (wajib array, `id` angka unik, `name` teks, `price` angka >= 0).
6. Perbarui `docs/MENGUBAH-KONTEN.md` bila perlu.

## Resep 3 — Menambah Halaman Baru di Dashboard Penumpang

Contoh: halaman `armada`.

1. **Navigasi desktop** — tambahkan tombol dengan kelas `nav-pill` dan `data-nav="armada"`:
   ```html
   <button type="button" onclick="switchMainPage('armada')" data-nav="armada"
       class="nav-pill px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 text-slate-600 hover:text-slate-900">
       <i class="fa-solid fa-car-side"></i> Armada
   </button>
   ```
2. **Navigasi mobile** — tombol dengan kelas `nav-pill-mob` dan `data-nav="armada"`.
3. **Footer** (opsional) — tautan `<a href="#armada" onclick="switchMainPage('armada'); return false;">`.
4. **Markup halaman** — letakkan di antara section lain:
   ```html
   <section id="page-armada" class="main-page hidden space-y-8">
       <div id="vehicles-grid" class="grid grid-cols-1 md:grid-cols-3 gap-5"></div>
   </section>
   ```
5. **Daftarkan halaman** di `switchMainPage`:
   ```js
   const valid = ['travel', 'cargo', 'wisata', 'hotel', 'tracking', 'info', 'armada'];
   ```
   Lalu tambahkan `'armada'` di daftar hash pada blok init (`['travel', 'cargo', ...]`) agar deep link `#armada` bekerja.
6. **Render** — panggil fungsi render halaman dari `renderEverything()`.
7. **Opsional:** tambahkan shortcut di `manifest.json` dan tambahkan file baru ke `CORE_ASSETS` di `sw.js` bila membuat aset baru.

## Resep 4 — Mengubah Tema Warna

Tidak ada file konfigurasi Tailwind; kelas utilitas dipakai langsung di markup. Warna utama aplikasi saat ini:

| Peran | Kelas / nilai |
| --- | --- |
| Warna utama (tombol, tab aktif, harga) | `red-600`, `red-700`, `red-500`, `red-50`, `red-100` |
| Latar gelap (footer, sidebar admin, top bar) | `slate-950`, `slate-900` |
| WhatsApp / sukses | `emerald-600`, `emerald-700`, `emerald-400`, `emerald-500` |
| Promo hotel | `blue-600`, `sky-600`, `indigo-700` |
| Aksen bintang / peringatan | `amber-400`, `amber-500` |

Langkah mengganti warna utama:

1. Ganti nama kelas warna utama secara konsisten di `index.html` dan `admin.html` (mis. semua `red-600` → warna pilihan lain, termasuk `hover:` dan `border-`).
2. Perbarui nilai hex yang tertulis langsung: `.hero-gradient`, `.seat-selected`, `.seat-available:hover` di `<style>` `index.html`; `meta theme-color` di kedua HTML; `theme_color` & `background_color` di `manifest.json` / `manifest-admin.json`.
3. Untuk warna kustom di luar palet Tailwind CDN, tambahkan di `index.html`:
   ```html
   <script>
       tailwind.config = { theme: { extend: { colors: { brand: { DEFAULT: '#0e7490', dark: '#155e75' } } } } };
   </script>
   ```
   lalu pakai kelas `bg-brand`, `hover:bg-brand-dark`, dst.
4. Uji kontras teks (WCAG AA) pada tombol, badge, dan teks di atas warna gelap.

## Resep 5 — Mengganti Logo, Ikon PWA & Identitas Aplikasi

1. **Logo:** unggah lewat Dashboard → Brand (tersimpan sebagai data URL di state lokal → ikut ke `site-config.json` saat Download) **atau** ganti file `assets/logo.jpg` dan ubah `brand.logo` di `data/site-config.json` (mis. `./assets/logo.png`).
2. **Ikon PWA** di `assets/`: `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `admin-icon-192.png`, `admin-icon-512.png`, `admin-icon-maskable-512.png`, `admin-apple-touch-icon.png`. Jaga ukuran sesuai nama file, lalu sesuaikan daftar `icons` di `manifest.json` dan `manifest-admin.json` bila nama berubah.
3. **Nama & metadata aplikasi**:
   - `manifest.json` / `manifest-admin.json`: `name`, `short_name`, `description`, `id`
   - `index.html` & `admin.html`: `<title>`, `<meta name="description">`, `<meta name="apple-mobile-web-app-title">`, `<img alt>`
   - `offline.html`: judul & teks
   - Blok init PWA di `admin.html` (`initPwa({ installButtonId, iosDialogId })`)
4. **Rebranding teks default:** cari string `GawaiTrans`, `62811366113`, dan `0811-366-113` di seluruh repo untuk mengganti nilai cadangan di:
   - `config.js` (`FALLBACK_STATE`, fallback di `formatWaNumber` & `formatWaDisplay`)
   - `index.html` (atribut awal sebelum `renderEverything` berjalan, mis. `href="https://wa.me/..."`)
   - `admin.html` (placeholder `'GawaiTrans'`, teks modal install)
   - `manifest*.json`, `offline.html`, `sw.js` (`CACHE_NAME`)
5. **Cache service worker:** setelah mengganti file di `assets/`, naikkan versi `CACHE_NAME` di `sw.js` (mis. `gawaitrans-pwa-v2` → `gawaitrans-pwa-v3`) agar pengguna lama mendapat aset baru. Navigasi HTML sudah network-first, jadi perubahan HTML/CSS/JS cukup di-reload.

## Resep 6 — Kapasitas Kursi Lebih dari 6

Denah kursi saat ini tetap 1–6: `renderSeatMap()` di `index.html` (`[1,2,3,4,5,6]`), `renderSeatsToggle()` di `admin.html`, label kursi di `index.html`, dan teks `0 / 6` di `admin.html`. Untuk mengubah jumlah kursi, jadikan daftar kursi satu sumber (mis. field baru `brand.seatCount` atau konstanta `SEAT_COUNT` di `config.js`), lalu ganti semua literal `6` / array kursi dengan nilai tersebut, termasuk label posisi kursi dan validasi `bookedSeats` di validator.

## Resep 7 — Sinkronisasi Cloud (Opsional)

Versi ini murni statis: data pengunjung tersimpan di browser masing-masing dan pesanan dikirim via WhatsApp. Bila butuh harga yang tersinkron otomatis ke semua perangkat dan login pemilik yang aman, tambahkan backend (mis. Next.js/API route + database Neon/Supabase, atau Supabase langsung):

- Ganti implementasi `GawaiTrans.loadState` / `saveState` dengan panggilan API, atau muat state awal dari API di `index.html`/`admin.html`.
- Pindahkan `auth.adminPin` ke autentikasi server (jangan pernah mengandalkan PIN di sisi klien untuk keamanan).
- Simpan `orders` dan `reviews` di server, bukan di `site-config.json` publik.

## Konvensi Wajib & Daftar Uji

- **Escape semua data sebelum masuk `innerHTML`** dengan `GT.escapeHtml(...)`; untuk URL gunakan `GT.sanitizeUrl(url, fallback)`. Untuk teks biasa, pakai `textContent`.
- **ID numerik unik** untuk semua item koleksi (dashboard memakai `Date.now()`).
- Jangan pernah menaruh data pribadi pelanggan atau rahasia di `data/site-config.json` — file itu publik.
- Setiap field/data baru wajib ditambahkan di: `FALLBACK_STATE`, `normalizeState`, form admin, render penumpang, `data/site-config.json`, dan validator.
- Jalankan `node scripts/validate-config.mjs` sebelum push (CI `.github/workflows/validate.yml` juga menjalankannya).
- Uji manual setelah perubahan:
  1. `/` — semua halaman tampil, data baru muncul, tidak ada error di konsol browser.
  2. `/admin` — login PIN, tambah/ubah/hapus data baru, lalu cek perubahan tampil di `/` (browser yang sama).
  3. Download `site-config.json` → validasi ulang file hasil download → pasang ke `data/` → reload dalam mode incognito.
  4. Mode offline / PWA masih memuat halaman (tidak ada aset hilang di `CORE_ASSETS`).
