# Mengubah & Menambah Konten

Panduan ini ditujukan untuk pemilik bisnis atau admin yang ingin mengubah isi website **tanpa menyentuh kode**. Seluruh konten website (harga, rute, jadwal, kargo, charter, paket wisata, hotel, promo, ulasan, teks halaman) berasal dari satu sumber data:

- **Dashboard Pemilik** (`/admin`) — mengubah data lalu menyimpannya ke browser (localStorage)
- **File `data/site-config.json`** — data yang dipublikasikan ke semua pengunjung

Keduanya memakai struktur data yang sama.

## Dua Cara Mengubah Konten

### Cara A — Lewat Dashboard Pemilik (disarankan)

1. Buka `https://domain-anda.com/admin` (di Vercel juga bisa `/owner` atau `/pemilik`; di hosting lain gunakan `/admin.html`).
2. Masuk dengan PIN pemilik. PIN awal **`1234`** — segera ganti di menu **Publish & Keamanan → Ubah PIN Akses Pemilik**.
3. Pilih menu di sidebar kiri:

   | Menu | Yang bisa diubah / ditambah |
   | --- | --- |
   | **Ringkasan** | Statistik + akses cepat |
   | **Brand, Hero & WA** | Nama brand, subjudul, nomor WhatsApp, teks top bar, banner hero, footer, copyright, upload logo |
   | **Rute, Harga & Kursi** | Tambah / ubah / hapus / nonaktifkan rute, jam keberangkatan, status kursi 1–6 |
   | **Tarif Kargo & Charter** | Batas berat dasar, biaya tambahan per kg, jenis paket kargo, opsi charter / drop off |
   | **Paket Wisata** | Tambah / ubah / hapus paket wisata (kategori Nusantara / Kalbar) |
   | **Hotel & Promo Traveloka** | Banner promo + kode voucher + link, daftar rekomendasi hotel |
   | **Pesanan & Resi** | Ubah status pesanan / resi, cari, filter, hapus |
   | **Info & Ulasan** | Teks Tentang Kami, Syarat & Ketentuan, Hubungi Kami; moderasi ulasan |
   | **Publish & Keamanan** | Download `site-config.json`, backup lengkap, import backup, ubah PIN, reset data |

4. Klik **Simpan** (atau **+ Tambah ...** / ikon tempat sampah untuk menghapus).
5. Perubahan **langsung tampil** di Dashboard Penumpang pada browser/perangkat yang sama.
6. Untuk menerbitkan ke **semua pengunjung**: buka **Publish & Keamanan → Download site-config.json**, lalu timpa `data/site-config.json` di repositori/hosting dan deploy ulang.

> **Catatan:** tombol **Download site-config.json** sengaja mengosongkan `orders` agar data pribadi pelanggan tidak ikut ke file publik. Untuk cadangan lengkap (termasuk pesanan), gunakan **Download Backup Lengkap**.

### Cara B — Edit langsung `data/site-config.json`

1. Buka file `data/site-config.json` di editor kode.
2. Ubah nilai atau tambahkan item baru (lihat [referensi field](#referensi-field-datasite-configjson) dan [contoh menambah item](#contoh-menambah-item-baru)).
3. Perbarui `meta.updatedAt` ke waktu edit Anda dalam format ISO 8601, contoh:
   ```json
   "meta": { "version": "2.0", "updatedAt": "2027-01-02T08:00:00.000Z" }
   ```
4. Jalankan validator:
   ```bash
   node scripts/validate-config.mjs
   ```
   Perbaiki semua `[error]` sebelum lanjut.
5. Commit & push ke GitHub (Vercel otomatis deploy), atau unggah manual ke hosting.

> **Kenapa `meta.updatedAt` penting?** Saat halaman dibuka, aplikasi membandingkan waktu `meta.updatedAt` di file JSON dengan data lokal yang tersimpan di browser (hasil edit dashboard). File JSON hanya dipakai jika waktunya **lebih baru** dari data lokal pengunjung. Kalau lupa memperbarui timestamp, pengunjung yang pernah mengedit lewat dashboard bisa tetap melihat data lokalnya. Cara paling aman: edit lewat dashboard lalu **Download site-config.json** (timestamp otomatis diperbarui), atau edit manual lalu set `meta.updatedAt` ke waktu sekarang.

## Cara Kerja Sinkronisasi Data

Aplikasi ini adalah situs statis (tanpa server/database), sehingga data disimpan di dua tempat:

| Lokasi | Isi | Catatan |
| --- | --- | --- |
| `data/site-config.json` (server/hosting) | Konten yang dipublikasikan | Sumber data untuk semua pengunjung baru |
| `localStorage` browser (`gawaitrans_full_state_v2`) | Hasil edit dashboard + pesanan, ulasan, status kursi di perangkat itu | Hanya ada di perangkat tersebut |

Aturan pemilihan data saat halaman dibuka:

1. File JSON dianggap lebih baru → data JSON dipakai; pesanan lokal yang belum ada di JSON tetap dipertahankan.
2. Data lokal lebih baru → data lokal dipakai (perubahan dashboard Anda belum terbit).
3. Tidak ada data lokal → data JSON dipakai.
4. Jika file JSON gagal dimuat → memakai data bawaan di `config.js` (`FALLBACK_STATE`).

Karena itu:

- Perubahan dari dashboard hanya ada di perangkat Anda sampai `site-config.json` baru di-deploy.
- Untuk melihat persis apa yang dilihat pengunjung baru, buka website di jendela **incognito** atau tekan **Reset Data** di menu Publish & Keamanan (menghapus data lokal dan memuat ulang dari file JSON).
- Pesanan/resi/ulasan yang dibuat penumpang **tidak otomatis masuk** ke dashboard pemilik di perangkat lain; pesanan dikirim ke WhatsApp Admin lewat tombol yang tersedia, sedangkan salinan lokalnya tersimpan di perangkat penumpang. Menerima pesanan dalam aplikasi hanya terjadi jika penumpang memesan di browser yang sama dengan dashboard pemilik.

## Referensi Field `data/site-config.json`

Struktur utama file:

```json
{
  "meta": {},
  "auth": {},
  "brand": {},
  "departures": [],
  "routes": [],
  "charterOptions": [],
  "cargoRates": {},
  "tours": [],
  "hotels": [],
  "affiliate": {},
  "info": {},
  "bookedSeats": [],
  "orders": [],
  "reviews": []
}
```

### `meta`

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `version` | teks | Versi data, contoh `"2.0"` |
| `updatedAt` | teks ISO 8601 | Waktu data diterbitkan; dipakai untuk memilih data terbaru |

### `auth`

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `adminPin` | teks | PIN masuk dashboard pemilik, minimal 4 digit. Jangan biarkan `1234` di produksi |

### `brand`

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `name` | teks (wajib) | Nama brand |
| `subtitle` | teks | Subjudul di header, contoh `Travel • Taxi • Charter • Wisata & Kargo` |
| `wa` | teks (wajib) | Nomor WhatsApp format internasional tanpa `+`, contoh `6281234567890` |
| `waDisplay` | teks | Tampilan nomor di layar, contoh `0812-3456-7890` |
| `topLocation` | teks | Teks lokasi di bar atas |
| `topHours` | teks | Teks jam operasional di bar atas |
| `logo` | teks | Path lokal `./assets/logo.jpg`, URL `https://...`, atau data URL gambar |
| `heroBadge` | teks | Label kecil di atas judul hero |
| `heroTitle` | teks | Judul utama hero |
| `heroDesc` | teks | Deskripsi hero |
| `footerDesc` | teks | Deskripsi di footer |
| `copyright` | teks | Teks hak cipta footer |

### `departures`

Array teks jam keberangkatan travel. Minimal 1 item.

```json
["07:00 WIB (Pagi)", "10:00 WIB (Siang)", "14:00 WIB (Sore)", "19:00 WIB (Malam)"]
```

### `routes`

Array rute travel reguler. Minimal 1 rute aktif.

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `id` | angka unik | ID rute |
| `name` | teks | Nama rute |
| `price` | angka | Harga per kursi (Rupiah) |
| `est` | teks | Estimasi durasi, contoh `3 Jam` |
| `armada` | teks | Jenis armada |
| `active` | boolean | `false` = disembunyikan dari penumpang |

### `charterOptions`

Array layanan charter / drop off. Minimal 1 item.

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `id` | angka unik | ID opsi |
| `name` | teks | Nama layanan |
| `estPrice` | angka | Estimasi harga mulai; `0` = tanya admin |

### `cargoRates`

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `baseThresholdKg` | angka > 0 | Batas berat yang sudah termasuk tarif dasar (kg) |
| `extraPerKg` | angka | Biaya tambahan per kg di atas batas berat |
| `types[]` | array | Jenis paket: `id` (unik), `name`, `rate` (tarif dasar Rupiah) |

Estimasi ongkir di halaman penumpang dihitung: `rate + max(0, berat − baseThresholdKg) × extraPerKg`.

### `tours`

Array paket wisata (boleh kosong).

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `id` | angka unik | ID paket |
| `title` | teks | Judul paket |
| `price` | angka | Harga per peserta (Rupiah) |
| `duration` | teks | Durasi, contoh `4 Hari 3 Malam` |
| `category` | teks | `Nusantara` atau `Kalbar` (dipakai tombol filter) |
| `badge` | teks | Label pada kartu, contoh `Best Seller` |
| `desc` | teks | Deskripsi destinasi & fasilitas |

### `hotels`

Array rekomendasi hotel (boleh kosong).

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `id` | angka unik | ID hotel |
| `name` | teks | Nama hotel |
| `city` | teks | Kota |
| `price` | angka | Harga per malam (Rupiah) |
| `rating` | teks | Rating, contoh `"4.6"` |
| `desc` | teks | Deskripsi singkat |

### `affiliate`

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `badge` | teks | Label banner promo |
| `title` | teks | Judul banner |
| `desc` | teks | Deskripsi promo |
| `code` | teks | Kode voucher / promo yang bisa disalin |
| `flightUrl` | URL http(s) | Tujuan tombol tiket pesawat |
| `hotelUrl` | URL http(s) | Tujuan tombol hotel |

### `info`

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `about` | teks | Isi halaman Tentang Kami |
| `terms` | teks | Syarat & Ketentuan (`\n` untuk baris baru) |
| `contact` | teks | Alamat, jam, kontak (`\n` untuk baris baru) |

### `bookedSeats`

Array nomor kursi yang terisi (1–6), contoh `[2, 5]`. Kosongkan `[]` untuk semua kursi tersedia.

### `orders`

Array pesanan & resi. Setiap item: `code`, `type` (`TIKET` atau `RESI`), `service`, `title`, `customer`, `phone`, `date`, `amount`, `status`, `detailText`. **Biarkan `[]` di file publik** — pesanan pelanggan tidak boleh dipublikasikan. Data lengkap hanya ada di file backup.

### `reviews`

Array ulasan pelanggan (boleh kosong). Setiap item: `id`, `name`, `category`, `rating` (1–5), `date`, `message`.

## Contoh Menambah Item Baru

Salin salah satu objek berikut ke array yang sesuai di `data/site-config.json`. Pastikan **`id` berupa angka unik** (berbeda dari item lain di array yang sama, misalnya lanjutkan nomor terakhir atau pakai timestamp seperti `1798770000000`) dan pisahkan objek dengan koma.

**Rute travel baru** (tambahkan ke `routes`):

```json
{ "id": 7, "name": "Pontianak → Mempawah", "price": 90000, "est": "1.5 Jam", "armada": "Avanza", "active": true }
```

**Jadwal keberangkatan baru** (tambahkan ke `departures`):

```json
"06:00 WIB (Pagi)"
```

**Jenis paket kargo baru** (tambahkan ke `cargoRates.types`):

```json
{ "id": 5, "name": "Barang Pecah Belah / Fragile", "rate": 175000 }
```

**Opsi charter baru** (tambahkan ke `charterOptions`):

```json
{ "id": 5, "name": "Carter Hiace 14 Seat", "estPrice": 1500000 }
```

**Paket wisata baru** (tambahkan ke `tours`):

```json
{
  "id": 205,
  "title": "Paket Wisata Labuan Bajo 3H2M",
  "price": 4250000,
  "duration": "3 Hari 2 Malam",
  "category": "Nusantara",
  "badge": "Trip Populer",
  "desc": "Island hopping Pulau Padar, Pink Beach, Manta Point & Komodo. Termasuk hotel, transport, dan guide lokal."
}
```

**Hotel baru** (tambahkan ke `hotels`):

```json
{ "id": 4, "name": "Golden Flower Hotel Bandung", "city": "Bandung", "price": 650000, "rating": "4.6", "desc": "Dekat kawasan kuliner Braga dan pusat perbelanjaan." }
```

**Ulasan baru** (tambahkan ke `reviews`):

```json
{ "id": 4, "name": "Siti Aminah", "category": "Ulasan Perjalanan", "rating": 5, "date": "20 Des 2026", "message": "Perjalanan Pontianak ke Sambas lancar, driver tepat waktu dan ramah." }
```

**Ulasan / hotel / paket wisata** bisa dikosongkan dengan `[]` jika belum ada data. Sedangkan `routes`, `charterOptions`, `cargoRates.types`, dan `departures` minimal berisi 1 item.

### Tips Edit JSON Manual

- JSON tidak mendukung komentar (`//`) dan tidak boleh ada koma berlebih sebelum `}` atau `]`.
- Gunakan tanda kutip ganda `"` (bukan kutip tunggal).
- Untuk teks multi-baris pakai `\n`, contoh `"Baris 1\nBaris 2"`.
- Setelah selesai, jalankan `node scripts/validate-config.mjs`; skrip akan menunjukkan lokasi kesalahan (mis. `routes[3].price`).

## Menerbitkan Perubahan

| Hosting | Langkah |
| --- | --- |
| **Vercel (terhubung GitHub)** | Commit perubahan → push ke branch produksi → deploy otomatis |
| **Vercel (tanpa Git)** | Ganti `data/site-config.json` lewat pengelolaan file/deploy ulang proyek |
| **Hosting statis lain** (Netlify, cPanel, dll.) | Unggah ulang `data/site-config.json` (atau seluruh folder) |

Setelah terbit, buka website di jendela incognito untuk memastikan konten baru sudah tampil.
