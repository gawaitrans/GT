/* =====================================================================
 * GawaiTrans Shared State, Sync, Security & PWA Helper
 * Digunakan bersama oleh Dashboard Penumpang (index.html) dan
 * Dashboard Pemilik (admin.html).
 * ===================================================================== */
(function (global) {
    'use strict';

    const STORAGE_KEY = 'gawaitrans_full_state_v2';
    const PROFILE_KEY = 'gawaitrans_passenger_profile';
    const SYNC_CHANNEL_NAME = 'gawaitrans_sync_channel_v2';
    const SITE_CONFIG_API = './api/site-config';
    const OWNER_PIN_API = './api/owner-pin';
    const REMOTE_POLL_MS = 60000;

    const FALLBACK_STATE = {
        meta: { version: '2.0', updatedAt: '2026-12-31T00:00:00.000Z' },
        auth: { adminPin: '1234' },
        brand: {
            name: 'GawaiTrans',
            subtitle: 'Travel • Taxi • Charter • Wisata & Kargo',
            wa: '62811366113',
            waDisplay: '0811-366-113',
            topLocation: 'Kalimantan Barat & Wisata Nusantara',
            topHours: 'Door-to-Door 24 Jam',
            logo: './assets/logo.jpg',
            heroBadge: 'Transportasi Eksekutif • Wisata Nusantara • Kargo Kilat',
            heroTitle: 'Perjalanan Nyaman, Paket Wisata & Kirim Barang Bersama GawaiTrans',
            heroDesc: 'Pilih kursi langsung, booking hotel & wisata dari Pontianak, atau kirim paket kilat dengan Nomor Tiket & Resi otomatis terhubung ke WhatsApp Admin.',
            footerDesc: 'Layanan Travel Reguler, Taxi Bandara, Charter Mobil, Pengiriman Barang Express, dan Paket Wisata dari Pontianak ke seluruh Nusantara.',
            copyright: '© 2026 GawaiTrans. All rights reserved.'
        },
        departures: [
            '07:00 WIB (Pagi)',
            '10:00 WIB (Siang)',
            '14:00 WIB (Sore)',
            '19:00 WIB (Malam)'
        ],
        routes: [
            { id: 1, name: 'Pontianak → Singkawang', price: 150000, est: '3 Jam', armada: 'Innova Reborn / Avanza', active: true },
            { id: 2, name: 'Singkawang → Pontianak', price: 150000, est: '3 Jam', armada: 'Innova Reborn / Avanza', active: true },
            { id: 3, name: 'Pontianak → Sambas', price: 220000, est: '5 Jam', armada: 'Innova Reborn / Avanza', active: true },
            { id: 4, name: 'Pontianak → Sanggau', price: 250000, est: '4.5 Jam', armada: 'Innova Reborn / Hiace', active: true },
            { id: 5, name: 'Pontianak → Sintang', price: 380000, est: '7 Jam', armada: 'Innova Reborn / Hiace', active: true },
            { id: 6, name: 'Pontianak → Entikong (PLBN)', price: 300000, est: '5.5 Jam', armada: 'Innova Reborn', active: true }
        ],
        charterOptions: [
            { id: 1, name: 'Charter 1 Mobil Full (6 Seat)', estPrice: 0 },
            { id: 2, name: 'Drop Off Bandara Supadio', estPrice: 0 },
            { id: 3, name: 'Carter Dinas / Harian Dalam Kota', estPrice: 0 },
            { id: 4, name: 'Carter Antar Kabupaten Kalbar', estPrice: 0 }
        ],
        cargoRates: {
            baseThresholdKg: 5,
            extraPerKg: 10000,
            types: [
                { id: 1, name: 'Dokumen / Surat Penting', rate: 50000 },
                { id: 2, name: 'Paket Reguler (1 - 5 Kg)', rate: 75000 },
                { id: 3, name: 'Koli / Kardus Sedang (6 - 15 Kg)', rate: 120000 },
                { id: 4, name: 'Koli Besar / Elektronik / Sepeda', rate: 200000 }
            ]
        },
        tours: [
            {
                id: 201, title: 'Paket Wisata Bali Eksotis dari Pontianak 4H3M', price: 3850000, duration: '4 Hari 3 Malam', category: 'Nusantara', badge: 'Start Pontianak',
                desc: 'Explore Pantai Kuta, Uluwatu, Bedugul, Tanah Lot, Kintamani & Jimbaran. Termasuk hotel bintang 3, transport private & makan.',
                image: './assets/wisata/bali.webp',
                highlights: ['Pantai Kuta', 'Pura Luhur Uluwatu', 'Bedugul & Danau Beratan', 'Tanah Lot', 'Kintamani & Ubud', 'Pantai Jimbaran'],
                includes: ['Tiket pesawat PP Pontianak–Denpasar', 'Hotel bintang 3 (3 malam)', 'Transport private AC + BBM', 'Tour guide & driver', 'Makan 3x sehari', 'Tiket masuk objek wisata'],
                blog: 'Bali Eksotis adalah paket favorit keluarga dari Pontianak. Penerbangan pagi dari Bandara Supadio membawa Anda tiba di Denpasar sebelum siang, lalu check-in hotel bintang 3 di kawasan Kuta. Sore hari diisi santai di Pantai Kuta menikmati sunset pertama Anda di Pulau Dewata.\n\nHari kedua menjelajah Bali Utara: Bedugul, Pura Ulun Danu Beratan di atas danau, dilanjutkan wisata Tanah Lot saat matahari terbenam. Hari ketiga menyusuri Ubud dan Kintamani dengan pemandangan Gunung Batur, lalu malamnya menikmati seafood dinner di Pantai Jimbaran.\n\nHari keempat diisi belanja oleh-oleh khas Bali sebelum kembali ke Pontianak. Cocok untuk 2–6 orang, rombongan keluarga, atau liburan anniversary.'
            },
            {
                id: 202, title: 'Paket Surabaya – Malang – Batu – Bromo Sunrise 4H3M', price: 3450000, duration: '4 Hari 3 Malam', category: 'Nusantara', badge: 'Best Seller',
                desc: 'Start Pontianak via Surabaya: Jeep Bromo Sunrise, Jatim Park 2 / Museum Angkut Batu, Petik Apel Malang & Kuliner Surabaya.',
                image: './assets/wisata/bromo-malang.webp',
                highlights: ['Golden Sunrise Penanjakan', 'Jeep 4x4 Bromo', 'Jatim Park 2', 'Museum Angkut Batu', 'Petik Apel Malang', 'Kuliner Surabaya'],
                includes: ['Tiket pesawat PP Pontianak–Surabaya', 'Hotel bintang 3 (3 malam)', 'Jeep Bromo 4x4', 'Transport private AC', 'Makan 3x sehari', 'Tiket masuk objek wisata'],
                blog: 'Rute ini menggabungkan tiga kota favorit Jawa Timur: Surabaya, Malang, dan Batu dalam 4 hari 3 malam. Pesawat dari Pontianak mendarat di Surabaya, lalu langsung menuju Malang untuk beristirahat dan mencicipi kuliner malam.\n\nHari kedua diawali Golden Sunrise di Penanjakan 1 dengan Jeep 4x4 menuju kawah Bromo dan Savana Teletubbies. Siang hari lanjut ke Jatim Park 2, kemudian bermalam di Batu.\n\nHari ketiga mengunjungi Museum Angkut, Petik Apel Malang, dan wisata sekitar Batu. Hari keempat city tour ringan Surabaya, belanja, lalu penerbangan kembali ke Pontianak.'
            },
            {
                id: 203, title: 'Paket Bromo & Kawah Ijen Blue Fire dari Pontianak 4H3M', price: 3650000, duration: '4 Hari 3 Malam', category: 'Nusantara', badge: 'Adventure',
                desc: 'Petualangan menyaksikan fenomena Blue Fire Kawah Ijen Banyuwangi dilanjutkan Golden Sunrise Gunung Bromo & Savana.',
                image: './assets/wisata/ijen.webp',
                highlights: ['Blue Fire Kawah Ijen', 'Danau Kawah Ijen', 'Golden Sunrise Bromo', 'Savana Teletubbies', 'Pasir Berbisik', 'Bukit Cinta Penanjakan'],
                includes: ['Tiket pesawat PP dari Pontianak', 'Hotel bintang 3 (3 malam)', 'Guide lokal Kawah Ijen', 'Jeep Bromo 4x4', 'Transport private AC', 'Makan 3x sehari'],
                blog: 'Paket petualangan untuk pencinta alam dan fotografi. Dari Pontianak Anda terbang ke Surabaya atau Malang, lalu perjalanan darat menuju Banyuwangi untuk mendaki Kawah Ijen.\n\nDini hari Anda didampingi guide lokal menuju Paltuding untuk menyaksikan Blue Fire, fenomena api biru yang hanya ada di Ijen. Setelah matahari terbit, lanjut menikmati keindahan danau kawah asam berwarna toska.\n\nHari berikutnya menyeberang ke Lumajang, bermalam di Cemoro Lawang, lalu subuh mengejar Golden Sunrise Bromo, Savana Teletubbies, dan Pasir Berbisik sebelum kembali pulang ke Pontianak.'
            },
            {
                id: 204, title: 'Paket Wisata Jogjakarta & Kawah Dieng Plateau 4H3M', price: 3250000, duration: '4 Hari 3 Malam', category: 'Nusantara', badge: 'Favorit Keluarga',
                desc: 'Start Pontianak via YIA: Candi Borobudur, Malioboro, Tebing Breksi, serta Sunrise Sikunir, Telaga Warna & Kawah Sikidang Dieng.',
                image: './assets/wisata/jogja-dieng.webp',
                highlights: ['Candi Borobudur', 'Malioboro', 'Tebing Breksi', 'Sunrise Sikunir', 'Telaga Warna', 'Kawah Sikidang'],
                includes: ['Tiket pesawat PP Pontianak–Yogyakarta', 'Hotel bintang 3 (3 malam)', 'Transport private AC', 'Guide lokal', 'Makan 3x sehari', 'Tiket masuk Borobudur & Dieng'],
                blog: 'Jogjakarta dan Dieng dalam satu paket — budaya, sejarah, dan pemandangan pegunungan. Tiba di Yogyakarta melalui Bandara YIA, langsung menuju pusat kota untuk wisata Malioboro dan kuliner gudeg.\n\nHari kedua mengunjungi Candi Borobudur, Tebing Breksi, dan candi-candi lokal di sekitar Jogja. Hari ketiga perjalanan ke Wonosobo: Sunrise Sikunir, Telaga Warna, Kawah Sikidang, dan area perkebunan Dieng.\n\nHari keempat wisata belanja bakpia dan batik lalu penerbangan kembali ke Pontianak. Sangat pas untuk keluarga besar maupun study tour.'
            },
            {
                id: 101, title: 'Paket Wisata Singkawang & Pasir Panjang 2H1M', price: 850000, duration: '2 Hari 1 Malam', category: 'Kalbar', badge: 'Terlaris Kalbar',
                desc: 'Kunjungan Pantai Pasir Panjang, Vihara Tri Dharma Bumi Raya, Taman Cinta Pajintan, dan kuliner khas Singkawang.',
                image: './assets/wisata/singkawang.webp',
                highlights: ['Pantai Pasir Panjang', 'Vihara Tri Dharma Bumi Raya', 'Taman Cinta Pajintan', 'Bukit Bougenville', 'Pasar Hong Kong', 'Kuliner khas Singkawang'],
                includes: ['Transport AC door-to-door dari Pontianak', 'Hotel 1 malam (4 orang/kamar)', 'Guide lokal Singkawang', 'Tiket masuk objek wisata', 'Makan 2x', 'Parkir & retribusi'],
                blog: 'Liburan akhir pekan legendaris dari Pontianak. Perjalanan darat 3–4 jam menuju Singkawang dengan armada ber-AC dan penjemputan langsung di alamat Anda.\n\nHari pertama berwisata ke Pantai Pasir Panjang, Vihara Tri Dharma Bumi Raya, dan Taman Cinta Pajintan, lalu menginap di hotel pusat kota. Malam hari Anda bebas menikmati kuliner khas Singkawang seperti chai kwe, kue keranjang, dan kopi tradisional.\n\nHari kedua pagi dikunjungi Bukit Bougenville dan Pasar Hong Kong sebelum kembali ke Pontianak. Cocok untuk keluarga, rombongan teman, atau liburan sekolah.'
            },
            {
                id: 102, title: 'City Tour Pontianak & Tugu Khatulistiwa Full Day', price: 450000, duration: '1 Hari Penuh', category: 'Kalbar', badge: 'City Tour',
                desc: 'Tugu Khatulistiwa, Keraton Kadriyah, Masjid Jami Sultan Syarif Abdurrahman, Aloe Vera Center & Wisata Sungai Kapuas.',
                image: './assets/wisata/pontianak.webp',
                highlights: ['Tugu Khatulistiwa', 'Keraton Kadriyah', 'Masjid Jami Sultan Syarif Abdurrahman', 'Aloe Vera Center', 'Susur Sungai Kapuas', 'Kuliner khas Pontianak'],
                includes: ['Kendaraan AC + driver', 'Guide lokal', 'Tiket masuk objek wisata', 'Susur Sungai Kapuas', 'Makan siang 1x', 'Air mineral'],
                blog: 'City tour satu hari penuh yang mencakup ikon paling terkenal dari Kota Khatulistiwa. Penjemputan pagi dari hotel atau bandara, dipandu guide lokal berbahasa Indonesia.\n\nDestinasi utama: Tugu Khatulistiwa, Keraton Kadriyah, Masjid Jami Sultan Syarif Abdurrahman, dan Aloe Vera Center. Siang hari melanjutkan susur Sungai Kapuas dengan perahu untuk melihat kehidupan tepi sungai, dilanjutkan wisata kuliner khas Pontianak.\n\nPaket sudah termasuk kendaraan, tiket masuk, dan guide. Sangat menarik untuk tamu luar daerah yang baru tiba di Pontianak.'
            }
        ],
        fleet: [
            { id: 1, name: 'Toyota Innova Reborn / Zenix', seats: 6, image: './assets/armada/innova.webp', desc: 'MPV premium dengan kabin paling lega, AC dingin, dan suspensi nyaman untuk perjalanan jauh antar kabupaten.' },
            { id: 2, name: 'Toyota Avanza', seats: 7, image: './assets/armada/avanza.webp', desc: 'MPV favorit keluarga. Irit bahan bakar, lincah di dalam kota, tetap nyaman untuk rute luar kota.' },
            { id: 3, name: 'Toyota Calya', seats: 7, image: './assets/armada/calya.webp', desc: 'City MPV kompak dan hemat untuk drop-off bandara, dinas harian, serta perjalanan dalam kota.' },
            { id: 4, name: 'Daihatsu Sigra', seats: 7, image: './assets/armada/sigra.webp', desc: 'Pilihan ekonomis untuk rombongan kecil, antar jemput bandara, dan wisata dalam kota.' },
            { id: 5, name: 'Toyota Hiace Commuter', seats: 15, image: './assets/armada/hiace.webp', desc: 'Minibus 15 penumpang untuk rombongan kantor, keluarga besar, study tour, dan wisata hemat.' }
        ],
        hotels: [
            { id: 1, name: 'Hotel Maestro Pontianak', city: 'Pontianak Kota', price: 480000, rating: '4.6', desc: 'Lokasi strategis dekat pusat kuliner Gajah Mada & Bandara Supadio.' },
            { id: 2, name: 'Swiss-Belinn Singkawang', city: 'Singkawang', price: 590000, rating: '4.7', desc: 'Akses langsung ke Singkawang Grand Mall, cocok untuk keluarga.' },
            { id: 3, name: 'Harper Malioboro Yogyakarta', city: 'Jogjakarta', price: 780000, rating: '4.8', desc: 'Dekat Stasiun Tugu dan kawasan wisata Malioboro.' }
        ],
        promos: [
            { id: 1, code: 'GAWAITRANS10', type: 'percent', value: 10, start: '2026-01-01', end: '2027-12-31', active: true },
            { id: 2, code: 'HEMAT50K', type: 'nominal', value: 50000, start: '2026-01-01', end: '2027-12-31', active: true },
            { id: 3, code: 'NATAL2025', type: 'percent', value: 15, start: '2025-12-01', end: '2025-12-31', active: true }
        ],
        affiliate: {
            badge: 'Partner Resmi Affiliate Traveloka',
            title: 'Promo Tiket Pesawat dari Pontianak & Voucher Hotel Hemat hingga 50%!',
            desc: 'Dapatkan harga spesial penerbangan Pontianak (PNK) ke Jakarta, Surabaya, Bali, Jogja, serta diskon hotel pilihan. Gunakan kode promo di bawah saat checkout Traveloka.',
            code: 'GAWAITRANS26',
            flightUrl: 'https://www.traveloka.com/id-id/flight',
            hotelUrl: 'https://www.traveloka.com/id-id/hotel'
        },
        info: {
            about: 'GawaiTrans adalah penyedia layanan transportasi terpadu yang berbasis di Pontianak, Kalimantan Barat.',
            terms: '1. Pemesanan tiket travel reguler wajib mencantumkan alamat penjemputan dan tujuan yang jelas.\n2. Penumpang diharapkan siap 30 menit sebelum jadwal keberangkatan.',
            contact: 'Kantor Operasional: Jl. Ahmad Yani / Pontianak, Kalimantan Barat\nWhatsApp Admin 24 Jam: 0811-366-113',
            ticketTerms: [
                'Harga tiket dihitung per kursi dan sudah termasuk layanan antar-jemput (door-to-door) di area kota sesuai rute.',
                'Penumpang wajib siap di alamat penjemputan minimal 30 menit sebelum jadwal keberangkatan.',
                'Tunjukkan Nomor Tiket (GT-TKT-...) saat penjemputan sebagai bukti pemesanan yang sah.',
                'Pembatalan atau reschedule paling lambat 6 jam sebelum keberangkatan melalui WhatsApp Admin. Tiket yang tidak dikonfirmasi dianggap hangus.',
                'Anak usia 3 tahun ke atas dikenakan tarif penuh (memakai kursi); anak di bawah 3 tahun gratis tanpa kursi.',
                'Bagasi gratis maksimal 20 kg per penumpang. Kelebihan bagasi dikenakan biaya tambahan sesuai kesepakatan.',
                'Jadwal dapat bergeser karena kondisi lalu lintas, cuaca, atau situasi darurat di jalan; admin akan menginformasikan perubahan via WhatsApp.',
                'Pelunasan pembayaran dilakukan sebelum keberangkatan atau sesuai kesepakatan dengan admin. Nomor tiket bukan bukti lunas jika belum dikonfirmasi.'
            ]
        },
        bookedSeats: [],
        orders: [],
        reviews: []
    };

    function deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function escapeHtml(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function sanitizeUrl(url, fallback) {
        const raw = String(url ?? '').trim();
        if (/^https?:\/\//i.test(raw) || raw.startsWith('./') || raw.startsWith('/')) return raw;
        if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(raw)) return raw;
        return fallback || '#';
    }

    function formatWaDisplay(num) {
        const digits = String(num || '').replace(/\D/g, '');
        if (digits.startsWith('62') && digits.length >= 10) {
            const local = '0' + digits.slice(2);
            return local.replace(/(\d{4})(\d{3,4})(\d+)/, '$1-$2-$3');
        }
        return digits || '0811-366-113';
    }

    function formatWaNumber(num) {
        const digits = String(num || '').replace(/\D/g, '');
        if (!digits) return '62811366113';
        if (digits.startsWith('0')) return '62' + digits.slice(1);
        if (digits.startsWith('8')) return '62' + digits;
        return digits;
    }

    function formatRupiah(num) {
        return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
    }

    function toDateKey(date) {
        const d = date instanceof Date ? date : new Date(date);
        if (Number.isNaN(d.getTime())) return '';
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function formatDateShort(value) {
        const [year, month, day] = String(value || '').slice(0, 10).split('-');
        if (!year || !month || !day) return '';
        const date = new Date(Number(year), Number(month) - 1, Number(day));
        if (Number.isNaN(date.getTime())) return '';
        return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    function normalizePromo(promo, index) {
        const raw = promo && typeof promo === 'object' ? promo : {};
        return {
            id: raw.id || index + 1,
            code: String(raw.code || '').toUpperCase().replace(/\s+/g, ''),
            type: raw.type === 'nominal' ? 'nominal' : 'percent',
            value: Math.max(0, Number(raw.value) || 0),
            start: String(raw.start || '').slice(0, 10),
            end: String(raw.end || '').slice(0, 10),
            active: raw.active !== false
        };
    }

    function isPromoValid(promo, dateKey) {
        if (!promo || promo.active === false) return false;
        const today = dateKey || toDateKey(new Date());
        if (promo.start && today < String(promo.start).slice(0, 10)) return false;
        if (promo.end && today > String(promo.end).slice(0, 10)) return false;
        return true;
    }

    function promoLabel(promo) {
        if (!promo) return '';
        return promo.type === 'nominal'
            ? formatRupiah(promo.value)
            : `${Number(promo.value) || 0}%`;
    }

    function promoDiscount(promo, amount) {
        const base = Math.max(0, Number(amount) || 0);
        if (!base || !isPromoValid(promo)) return 0;
        const nominal = Number(promo.value) || 0;
        const raw = promo.type === 'nominal'
            ? nominal
            : Math.round(base * nominal / 100);
        return Math.min(base, Math.max(0, Math.round(raw)));
    }

    function findPromo(promos, code) {
        const target = String(code || '').toUpperCase().replace(/\s+/g, '');
        if (!target) return null;
        return (Array.isArray(promos) ? promos : []).find(p =>
            String(p && p.code ? p.code : '').toUpperCase().replace(/\s+/g, '') === target
        ) || null;
    }

    function normalizeState(raw) {
        const base = deepClone(FALLBACK_STATE);
        if (!raw || typeof raw !== 'object') return base;

        const baseToursById = new Map(base.tours.map(t => [String(t.id), t]));
        const merged = {
            ...base,
            ...raw,
            meta: { ...base.meta, ...(raw.meta || {}) },
            auth: { ...base.auth, ...(raw.auth || {}) },
            brand: { ...base.brand, ...(raw.brand || {}) },
            affiliate: { ...base.affiliate, ...(raw.affiliate || {}) },
            info: { ...base.info, ...(raw.info || {}) },
            cargoRates: {
                ...base.cargoRates,
                ...(raw.cargoRates || {}),
                types: Array.isArray(raw.cargoRates?.types) && raw.cargoRates.types.length
                    ? raw.cargoRates.types
                    : base.cargoRates.types
            },
            departures: Array.isArray(raw.departures) && raw.departures.length ? raw.departures : base.departures,
            routes: Array.isArray(raw.routes) && raw.routes.length
                ? raw.routes.map(r => ({ active: true, armada: 'Innova Reborn / Avanza', ...r }))
                : base.routes,
            charterOptions: Array.isArray(raw.charterOptions) && raw.charterOptions.length
                ? raw.charterOptions
                : base.charterOptions,
            tours: (Array.isArray(raw.tours) ? raw.tours : base.tours).map(t => {
                const fallback = baseToursById.get(String(t.id)) || {};
                return {
                    ...t,
                    image: t.image || fallback.image || '',
                    blog: t.blog || fallback.blog || t.desc || '',
                    highlights: Array.isArray(t.highlights) && t.highlights.length ? t.highlights : (fallback.highlights || []),
                    includes: Array.isArray(t.includes) && t.includes.length ? t.includes : (fallback.includes || [])
                };
            }),
            fleet: Array.isArray(raw.fleet) && raw.fleet.length ? raw.fleet : base.fleet,
            hotels: Array.isArray(raw.hotels) ? raw.hotels : base.hotels,
            promos: (Array.isArray(raw.promos) ? raw.promos : base.promos).map(normalizePromo),
            bookedSeats: Array.isArray(raw.bookedSeats) ? raw.bookedSeats : [],
            orders: Array.isArray(raw.orders) ? raw.orders : [],
            reviews: Array.isArray(raw.reviews) ? raw.reviews : base.reviews
        };

        // Ensure logo uses local asset path if empty
        if (!merged.brand.logo) merged.brand.logo = './assets/logo.jpg';
        merged.brand.wa = formatWaNumber(merged.brand.wa);
        merged.brand.waDisplay = merged.brand.waDisplay || formatWaDisplay(merged.brand.wa);
        if (!Array.isArray(merged.info.ticketTerms) || !merged.info.ticketTerms.length) {
            merged.info.ticketTerms = base.info.ticketTerms;
        }
        return merged;
    }

    function readLocalState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            return JSON.parse(raw);
        } catch {
            return null;
        }
    }

    async function fetchJsonWithMeta(url) {
        try {
            const res = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' });
            if (!res.ok) return null;
            const type = res.headers.get('content-type') || '';
            if (!type.includes('json')) return null;
            return { data: await res.json(), headers: res.headers };
        } catch {
            return null;
        }
    }

    // Data produksi diambil dari server sinkron (Vercel Blob) lebih dulu,
    // lalu jatuh ke file statis data/site-config.json untuk hosting statis/offline.
    async function fetchRemoteConfig() {
        const cloudRes = await fetchJsonWithMeta(SITE_CONFIG_API);
        if (cloudRes && cloudRes.data && typeof cloudRes.data === 'object' && cloudRes.data.brand) {
            // Server sinkron menandai data tersimpan sebagai 'cloud';
            // 'default' berarti masih memakai data bawaan (belum pernah diterbitkan / sudah direset).
            return { config: cloudRes.data, fromCloud: cloudRes.headers.get('x-config-source') !== 'default' };
        }
        const staticRes = await fetchJsonWithMeta('./data/site-config.json');
        if (staticRes && staticRes.data && typeof staticRes.data === 'object') {
            return { config: staticRes.data, fromCloud: false };
        }
        return { config: null, fromCloud: false };
    }

    function shouldTakeRemote(local, remote) {
        const remoteTime = Date.parse((remote.meta && remote.meta.updatedAt) || '') || 0;
        if (!remoteTime) return false;
        const localMeta = local.meta || {};
        if (localMeta.pendingPublish) return false;
        if (typeof localMeta.publishedAt === 'string' && localMeta.publishedAt) {
            return remoteTime > (Date.parse(localMeta.publishedAt) || 0);
        }
        // Data lokal lama (sebelum sinkron otomatis): pertahankan perbandingan timestamp
        return remoteTime > (Date.parse(localMeta.updatedAt || '') || 0);
    }

    function mergeLocalOnly(merged, local) {
        if (!local) return merged;
        if (Array.isArray(local.orders) && local.orders.length > 0) {
            const seen = new Set(merged.orders.map(o => o.code));
            merged.orders = [...local.orders.filter(o => !seen.has(o.code)), ...merged.orders];
        }
        if (Array.isArray(local.reviews) && local.reviews.length > 0) {
            const seenReviews = new Set(merged.reviews.map(r => String(r.id)));
            merged.reviews = [...local.reviews.filter(r => !seenReviews.has(String(r.id))), ...merged.reviews];
        }
        return merged;
    }

    async function loadState() {
        const remote = await fetchRemoteConfig();
        const remoteConfig = remote.config;
        // Stempel waktu produksi hanya berlaku untuk data dari server sinkron (bukan file statis)
        const remoteStamp = remote.fromCloud && remoteConfig && remoteConfig.meta && remoteConfig.meta.updatedAt
            ? remoteConfig.meta.updatedAt
            : '';
        const local = readLocalState();

        // Data produksi lebih baru dari salinan di perangkat ini: pakai katalog produksi
        // sambil mempertahankan pesanan & ulasan yang dibuat lokal.
        if (local && remoteConfig && shouldTakeRemote(local, remoteConfig)) {
            const merged = mergeLocalOnly(normalizeState(remoteConfig), local);
            merged.meta.publishedAt = remoteStamp;
            return { state: merged, source: 'remote-updated', remoteConfig, remoteStamp };
        }

        if (local) {
            const state = normalizeState(local);
            if (remoteStamp && !state.meta.publishedAt && !state.meta.pendingPublish) {
                state.meta.publishedAt = remoteStamp;
            }
            return { state, source: 'local', remoteConfig, remoteStamp };
        }
        if (remoteConfig) {
            const state = normalizeState(remoteConfig);
            state.meta.publishedAt = remoteStamp;
            return { state, source: 'remote', remoteConfig, remoteStamp };
        }
        return { state: normalizeState(FALLBACK_STATE), source: 'fallback', remoteConfig: null, remoteStamp: '' };
    }

    const syncChannel = typeof BroadcastChannel !== 'undefined'
        ? new BroadcastChannel(SYNC_CHANNEL_NAME)
        : null;

    function saveState(state, origin) {
        const next = normalizeState(state);
        next.meta.updatedAt = new Date().toISOString();
        if (origin === 'owner') next.meta.pendingPublish = true;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        if (syncChannel) {
            syncChannel.postMessage({ type: 'state-updated', origin: origin || 'app', updatedAt: next.meta.updatedAt });
        }
        return next;
    }

    // Tandai data lokal sudah sama dengan versi produksi terakhir yang tersimpan.
    function markPublished(publishedAt) {
        const local = readLocalState();
        if (!local) return null;
        const next = normalizeState(local);
        next.meta.publishedAt = publishedAt || next.meta.updatedAt;
        delete next.meta.pendingPublish;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
    }

    function buildPublicConfig(state) {
        const payload = deepClone(state);
        payload.meta = { ...(payload.meta || {}), updatedAt: new Date().toISOString() };
        delete payload.meta.pendingPublish;
        delete payload.meta.publishedAt;
        delete payload.auth;
        payload.orders = [];
        return payload;
    }

    async function verifyOwnerPin(pin) {
        try {
            const res = await fetch(OWNER_PIN_API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ pin: String(pin || '') })
            });
            const data = await res.json().catch(() => null);
            if (!data || typeof data !== 'object') {
                return { reachable: false, configured: false, valid: false, rateLimited: false };
            }
            return {
                reachable: true,
                configured: Boolean(data.configured),
                valid: Boolean(data.valid),
                rateLimited: res.status === 429 || data.error === 'rate_limited'
            };
        } catch {
            return { reachable: false, configured: false, valid: false, rateLimited: false };
        }
    }

    async function publishState(state, pin) {
        let res;
        try {
            res = await fetch(SITE_CONFIG_API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-owner-pin': String(pin || '') },
                body: JSON.stringify(buildPublicConfig(state))
            });
        } catch {
            throw Object.assign(new Error('Tidak ada koneksi internet. Perubahan akan dikirim ulang otomatis.'), { code: 'offline' });
        }
        const data = await res.json().catch(() => null);
        if (!res.ok || !data || !data.ok) {
            throw Object.assign(
                new Error((data && data.message) || 'Gagal menyinkronkan ke produksi.'),
                { status: res.status, code: (data && data.error) || (res.status === 404 ? 'endpoint_missing' : 'publish_failed') }
            );
        }
        return data;
    }

    async function resetPublishedState(pin) {
        let res;
        try {
            res = await fetch(SITE_CONFIG_API, {
                method: 'DELETE',
                headers: { 'x-owner-pin': String(pin || '') }
            });
        } catch {
            throw Object.assign(new Error('Tidak ada koneksi internet. Reset produksi dilewati.'), { code: 'offline' });
        }
        const data = await res.json().catch(() => null);
        if (!res.ok || !data || !data.ok) {
            throw Object.assign(
                new Error((data && data.message) || 'Gagal mereset data produksi.'),
                { status: res.status, code: (data && data.error) || (res.status === 404 ? 'endpoint_missing' : 'reset_failed') }
            );
        }
        return data;
    }

    // Pantau data produksi secara berkala agar halaman yang sudah terbuka ikut terbarui.
    function watchRemoteUpdates(callback, options) {
        const intervalMs = (options && options.intervalMs) || REMOTE_POLL_MS;
        let lastSeen = (options && options.since) || null;
        let stopped = false;
        let checking = false;

        async function check() {
            if (stopped || checking || document.hidden) return;
            checking = true;
            try {
                const remote = await fetchRemoteConfig();
                const stamp = remote.fromCloud && remote.config && remote.config.meta && remote.config.meta.updatedAt
                    ? remote.config.meta.updatedAt
                    : '';
                if (!stamp) return;
                if (stamp === lastSeen) return;
                const isFirstObservation = lastSeen === null;
                lastSeen = stamp;
                // Bila halaman dimuat saat data produksi sudah ada, pengamatan pertama hanya jadi patokan
                if (isFirstObservation && options && options.since) return;
                const loaded = await loadState();
                // 'remote' = belum ada salinan lokal (perangkat baru), 'remote-updated' = salinan lokal diganti data produksi terbaru
                if (loaded.source === 'remote-updated' || loaded.source === 'remote') callback(loaded);
            } finally {
                checking = false;
            }
        }

        const timer = setInterval(check, intervalMs);
        const onVisible = () => {
            if (!document.hidden) check();
        };
        document.addEventListener('visibilitychange', onVisible);
        window.addEventListener('focus', onVisible);

        return function stop() {
            stopped = true;
            clearInterval(timer);
            document.removeEventListener('visibilitychange', onVisible);
            window.removeEventListener('focus', onVisible);
        };
    }

    function clearLocalState() {
        localStorage.removeItem(STORAGE_KEY);
        if (syncChannel) {
            syncChannel.postMessage({ type: 'state-reset', updatedAt: new Date().toISOString() });
        }
    }

    function onExternalStateChange(callback) {
        window.addEventListener('storage', (e) => {
            if (e.key === STORAGE_KEY && e.newValue) {
                try {
                    callback(normalizeState(JSON.parse(e.newValue)));
                } catch { /* ignore */ }
            }
        });
        if (syncChannel) {
            syncChannel.addEventListener('message', (e) => {
                if (e.data && (e.data.type === 'state-updated' || e.data.type === 'state-reset')) {
                    const local = readLocalState();
                    callback(normalizeState(local || FALLBACK_STATE));
                }
            });
        }
    }

    // Accessible Toast notification using Popover="manual" + aria-live fallback
    let toastRegion = null;
    let liveAnnouncer = null;

    function ensureToastContainer() {
        if (!toastRegion) {
            toastRegion = document.createElement('div');
            toastRegion.setAttribute('role', 'region');
            toastRegion.setAttribute('aria-label', 'Notifikasi');
            toastRegion.className = 'gt-toast-stack';
            document.body.appendChild(toastRegion);
        }
        if (!liveAnnouncer) {
            liveAnnouncer = document.createElement('div');
            liveAnnouncer.setAttribute('aria-live', 'polite');
            liveAnnouncer.className = 'sr-only';
            document.body.appendChild(liveAnnouncer);
        }
    }

    function showToast(message, variant) {
        ensureToastContainer();
        const type = variant || 'success';
        const colorMap = {
            success: 'bg-emerald-600 text-white border-emerald-700',
            error: 'bg-red-600 text-white border-red-700',
            info: 'bg-slate-900 text-white border-slate-700',
            warning: 'bg-amber-500 text-slate-950 border-amber-600'
        };
        const iconMap = {
            success: 'fa-circle-check',
            error: 'fa-circle-exclamation',
            info: 'fa-circle-info',
            warning: 'fa-triangle-exclamation'
        };

        // Suppress toast behind modal dialogs so it isn't missed
        if (document.querySelector('dialog[open]')) {
            liveAnnouncer.textContent = message;
            return;
        }

        const toast = document.createElement('div');
        toast.className = `gt-toast ${colorMap[type] || colorMap.info} border rounded-xl px-4 py-3 shadow-xl flex items-center gap-2.5 text-xs font-bold max-w-sm`;
        toast.setAttribute('popover', 'manual');
        toast.innerHTML = `
            <i class="fa-solid ${iconMap[type] || iconMap.info} text-sm shrink-0"></i>
            <span class="flex-1 leading-snug">${escapeHtml(message)}</span>
            <button type="button" class="opacity-80 hover:opacity-100 p-1 rounded shrink-0" aria-label="Tutup notifikasi">
                <i class="fa-solid fa-xmark"></i>
            </button>
        `;

        const dismiss = () => {
            try {
                if (typeof toast.hidePopover === 'function' && toast.matches(':popover-open')) {
                    toast.hidePopover();
                }
            } catch { /* ignore */ }
            toast.remove();
        };

        toast.querySelector('button').addEventListener('click', dismiss);
        toastRegion.appendChild(toast);

        try {
            if (typeof toast.showPopover === 'function') {
                toast.showPopover();
            }
        } catch {
            // Fallback without popover support
        }

        if (typeof toast.ariaNotify === 'function') {
            toast.ariaNotify(message);
        } else {
            liveAnnouncer.textContent = '';
            setTimeout(() => { liveAnnouncer.textContent = message; }, 30);
        }

        let timer = null;
        const scheduleClose = () => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (toast.contains(document.activeElement)) {
                    scheduleClose();
                } else {
                    dismiss();
                }
            }, 3400);
        };
        toast.addEventListener('focusout', scheduleClose);
        scheduleClose();
    }

    // Native <dialog> light-dismiss fallback for browsers without closedby
    function initDialogLightDismissFallback() {
        if ('closedBy' in HTMLDialogElement.prototype) return;
        const isOutside = (e, dlg) => {
            const r = dlg.getBoundingClientRect();
            return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        document.querySelectorAll('dialog[closedby="any"]').forEach((dlg) => {
            let pressedOutside = false;
            dlg.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e, dlg); });
            dlg.addEventListener('pointerup', (e) => {
                if (pressedOutside && isOutside(e, dlg)) dlg.close();
            });
        });
    }

    // Standard cross-browser PWA install helper (beforeinstallprompt + iOS guide)
    let deferredInstallPrompt = null;

    function initPwa(options) {
        const opts = options || {};
        const installBtn = opts.installButtonId ? document.getElementById(opts.installButtonId) : null;
        const mobileInstallBtn = opts.mobileInstallButtonId ? document.getElementById(opts.mobileInstallButtonId) : null;
        const iosDialog = opts.iosDialogId ? document.getElementById(opts.iosDialogId) : null;

        if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
            navigator.serviceWorker.register('./sw.js').catch(() => {});
        }

        const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
        const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

        const setInstallVisible = (show) => {
            [installBtn, mobileInstallBtn].forEach((btn) => {
                if (!btn) return;
                btn.classList.toggle('hidden', !show);
                if (show) btn.classList.add('inline-flex');
                else btn.classList.remove('inline-flex');
            });
        };

        if (isStandalone) {
            setInstallVisible(false);
            return;
        }

        // Show button on iOS so user gets "Add to Home Screen" steps
        if (isIos) {
            setInstallVisible(true);
        }

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredInstallPrompt = e;
            setInstallVisible(true);
        });

        window.addEventListener('appinstalled', () => {
            deferredInstallPrompt = null;
            setInstallVisible(false);
            showToast('Aplikasi berhasil terpasang di perangkat Anda!', 'success');
        });

        const handleInstallClick = async () => {
            if (deferredInstallPrompt) {
                deferredInstallPrompt.prompt();
                const choice = await deferredInstallPrompt.userChoice;
                deferredInstallPrompt = null;
                if (choice.outcome === 'accepted') {
                    setInstallVisible(false);
                }
            } else if (iosDialog && typeof iosDialog.showModal === 'function') {
                iosDialog.showModal();
            } else {
                showToast('Buka menu browser (⋮) lalu pilih "Tambahkan ke layar utama" / "Install app".', 'info');
            }
        };

        [installBtn, mobileInstallBtn].forEach((btn) => {
            if (btn) btn.addEventListener('click', handleInstallClick);
        });
    }

    function downloadFile(filename, content, mimeType) {
        const blob = new Blob([content], { type: mimeType || 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    global.GawaiTrans = {
        STORAGE_KEY,
        PROFILE_KEY,
        FALLBACK_STATE,
        deepClone,
        escapeHtml,
        sanitizeUrl,
        formatWaNumber,
        formatWaDisplay,
        formatRupiah,
        toDateKey,
        formatDateShort,
        normalizePromo,
        isPromoValid,
        promoLabel,
        promoDiscount,
        findPromo,
        normalizeState,
        loadState,
        saveState,
        markPublished,
        buildPublicConfig,
        verifyOwnerPin,
        publishState,
        resetPublishedState,
        watchRemoteUpdates,
        clearLocalState,
        onExternalStateChange,
        showToast,
        initDialogLightDismissFallback,
        initPwa,
        downloadFile
    };
})(window);
