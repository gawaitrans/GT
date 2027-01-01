# Checklist Memulai Proyek dari Template

Gunakan checklist ini setelah menekan **Use this template → Create a new repository** di GitHub. Tandai setiap langkah agar aplikasi Anda siap tayang dengan identitas dan data sendiri.

## 1. Siapkan Repositori

- [ ] Buat repo baru dari template (https://github.com/gawaitrans/GT/generate) lalu clone ke komputer.
- [ ] Deploy pertama ke Vercel (Import Git Repository → Framework Preset: **Other**, tanpa build command) atau hosting statis lain.
- [ ] Pastikan `/`, `/admin`, dan `/data/site-config.json` bisa dibuka.

## 2. Ganti Identitas Brand

Cara cepat: Dashboard Pemilik (`/admin`) → **Brand, Hero & WA** → Simpan → **Publish & Keamanan** → Download `site-config.json` → timpa `data/site-config.json`.

Atau edit langsung `data/site-config.json` bagian `brand`:

- [ ] `brand.name`
- [ ] `brand.subtitle`
- [ ] `brand.topLocation`, `brand.topHours`
- [ ] `brand.heroBadge`, `brand.heroTitle`, `brand.heroDesc`
- [ ] `brand.footerDesc`, `brand.copyright`

Lalu sesuaikan teks statis yang tidak membaca `brand`:

- [ ] Cari `GawaiTrans` di seluruh repo → ganti nama aplikasi di `index.html`, `admin.html`, `manifest.json`, `manifest-admin.json`, `offline.html`, dan `config.js` (`FALLBACK_STATE` + komentar).
- [ ] Cari `62811366113` dan `0811-366-113` → ganti nomor cadangan di `config.js` (`FALLBACK_STATE.brand.wa`, `formatWaNumber`, `formatWaDisplay`), `index.html` (atribut awal `href`), dan `admin.html` (placeholder default).
- [ ] Perbarui `<title>`, `<meta name="description">`, `<meta name="apple-mobile-web-app-title">` di `index.html` dan `admin.html`.
- [ ] Perbarui `name`, `short_name`, `description`, `id` di `manifest.json` dan `manifest-admin.json`.
- [ ] Ganti `assets/logo.jpg` dengan logo Anda (atau unggah lewat dashboard).
- [ ] Ganti ikon PWA di `assets/` (`icon-*`, `admin-icon-*`, `apple-touch-icon*`) dan sesuaikan `icons` di kedua manifest.
- [ ] Naikkan `CACHE_NAME` di `sw.js` (mis. `v2` → `v3`) setelah mengganti aset.
- [ ] (Opsional) Ganti nama kunci localStorage (`gawaitrans_*` di `config.js` dan `admin.html`) agar tidak bentrok dengan aplikasi lama.

## 3. Kontak & Keamanan

- [ ] Set `brand.wa` ke nomor WhatsApp bisnis (format `62...`).
- [ ] Ganti PIN pemilik: Dashboard → **Publish & Keamanan → Ubah PIN Akses Pemilik**, minimal 4 digit, jangan `1234`.
- [ ] Simpan PIN baru; ingat bahwa PIN tersimpan di file/hosting statis sehingga hanya berfungsi sebagai pengaman ringan, bukan autentikasi server.
- [ ] Jangan pernah menaruh data pelanggan, API key, atau rahasia apa pun di `data/site-config.json` atau repo.

## 4. Ganti Data Contoh

Lewat Dashboard Pemilik (menu sesuai) atau edit `data/site-config.json`:

- [ ] `routes` — hapus/ganti rute & harga contoh; sisakan minimal 1 rute aktif.
- [ ] `charterOptions` — opsi charter / drop off.
- [ ] `cargoRates` — batas berat, biaya per kg, jenis paket kargo.
- [ ] `departures` — jam keberangkatan.
- [ ] `tours` — paket wisata (kategori `Nusantara` / `Kalbar`).
- [ ] `hotels` — rekomendasi hotel.
- [ ] `affiliate` — ganti link Traveloka & kode promo dengan milik Anda (atau arahkan ke kanal lain).
- [ ] `info` — Tentang Kami, Syarat & Ketentuan, Hubungi Kami.
- [ ] `reviews` — ganti ulasan contoh dengan ulasan asli, atau kosongkan `[]`.
- [ ] `bookedSeats` → `[]`, `orders` → `[]`.
- [ ] Setelah edit manual: perbarui `meta.updatedAt` ke waktu sekarang (format ISO 8601), lalu jalankan `node scripts/validate-config.mjs`.

## 5. Warna & Tampilan (Opsional)

- [ ] Ganti warna utama (`red-600`/`red-700`, `.hero-gradient`, `meta theme-color`, `theme_color` manifest) — lihat [docs/MENAMBAH-FITUR.md](MENAMBAH-FITUR.md) Resep 4.
- [ ] Periksa kontras teks dan tampilan di HP (375 px) serta desktop.

## 6. Terbitkan & Uji

- [ ] `node scripts/validate-config.mjs` → **LULUS**.
- [ ] Commit & push; pastikan GitHub Actions **Validasi Konfigurasi** hijau.
- [ ] Deploy berhasil; buka situs di jendela incognito.
- [ ] Uji pemesanan tiket, charter, kargo, wisata, hotel → tombol WhatsApp mengarah ke nomor yang benar.
- [ ] Uji lacak tiket/resi (data tersimpan di perangkat yang sama) dan kirim ulasan.
- [ ] Install PWA di Android/desktop (tombol **Install App**) dan iOS (Safari → Tambah ke Layar Utama) untuk kedua aplikasi.
- [ ] Uji offline: halaman tetap terbuka dengan halaman offline/cache.
- [ ] (Jika perlu) hapus/menyesuaikan `.github/workflows/validate.yml` atau `vercel.json` bila hosting bukan Vercel.
