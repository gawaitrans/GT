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
            { id: 201, title: 'Paket Wisata Bali Eksotis dari Pontianak 4H3M', price: 3850000, duration: '4 Hari 3 Malam', category: 'Nusantara', badge: 'Start Pontianak', desc: 'Explore Pantai Kuta, Uluwatu, Bedugul, Tanah Lot, Kintamani & Jimbaran. Termasuk hotel bintang 3, transport private & makan.' },
            { id: 202, title: 'Paket Surabaya – Malang – Batu – Bromo Sunrise 4H3M', price: 3450000, duration: '4 Hari 3 Malam', category: 'Nusantara', badge: 'Best Seller', desc: 'Start Pontianak via Surabaya: Jeep Bromo Sunrise, Jatim Park 2 / Museum Angkut Batu, Petik Apel Malang & Kuliner Surabaya.' },
            { id: 203, title: 'Paket Bromo & Kawah Ijen Blue Fire dari Pontianak 4H3M', price: 3650000, duration: '4 Hari 3 Malam', category: 'Nusantara', badge: 'Adventure', desc: 'Petualangan menyaksikan fenomena Blue Fire Kawah Ijen Banyuwangi dilanjutkan Golden Sunrise Gunung Bromo & Savana.' },
            { id: 204, title: 'Paket Wisata Jogjakarta & Kawah Dieng Plateau 4H3M', price: 3250000, duration: '4 Hari 3 Malam', category: 'Nusantara', badge: 'Favorit Keluarga', desc: 'Start Pontianak via YIA: Candi Borobudur, Malioboro, Tebing Breksi, serta Sunrise Sikunir, Telaga Warna & Kawah Sikidang Dieng.' },
            { id: 101, title: 'Paket Wisata Singkawang & Pasir Panjang 2H1M', price: 850000, duration: '2 Hari 1 Malam', category: 'Kalbar', badge: 'Terlaris Kalbar', desc: 'Kunjungan Pantai Pasir Panjang, Vihara Tri Dharma Bumi Raya, Taman Cinta Pajintan, dan kuliner khas Singkawang.' },
            { id: 102, title: 'City Tour Pontianak & Tugu Khatulistiwa Full Day', price: 450000, duration: '1 Hari Penuh', category: 'Kalbar', badge: 'City Tour', desc: 'Tugu Khatulistiwa, Keraton Kadriyah, Masjid Jami Sultan Syarif Abdurrahman, Aloe Vera Center & Wisata Sungai Kapuas.' }
        ],
        hotels: [
            { id: 1, name: 'Hotel Maestro Pontianak', city: 'Pontianak Kota', price: 480000, rating: '4.6', desc: 'Lokasi strategis dekat pusat kuliner Gajah Mada & Bandara Supadio.' },
            { id: 2, name: 'Swiss-Belinn Singkawang', city: 'Singkawang', price: 590000, rating: '4.7', desc: 'Akses langsung ke Singkawang Grand Mall, cocok untuk keluarga.' },
            { id: 3, name: 'Harper Malioboro Yogyakarta', city: 'Jogjakarta', price: 780000, rating: '4.8', desc: 'Dekat Stasiun Tugu dan kawasan wisata Malioboro.' }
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
            contact: 'Kantor Operasional: Jl. Ahmad Yani / Pontianak, Kalimantan Barat\nWhatsApp Admin 24 Jam: 0811-366-113'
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

    function normalizeState(raw) {
        const base = deepClone(FALLBACK_STATE);
        if (!raw || typeof raw !== 'object') return base;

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
            tours: Array.isArray(raw.tours) ? raw.tours : base.tours,
            hotels: Array.isArray(raw.hotels) ? raw.hotels : base.hotels,
            bookedSeats: Array.isArray(raw.bookedSeats) ? raw.bookedSeats : [],
            orders: Array.isArray(raw.orders) ? raw.orders : [],
            reviews: Array.isArray(raw.reviews) ? raw.reviews : base.reviews
        };

        // Ensure logo uses local asset path if empty
        if (!merged.brand.logo) merged.brand.logo = './assets/logo.jpg';
        merged.brand.wa = formatWaNumber(merged.brand.wa);
        merged.brand.waDisplay = merged.brand.waDisplay || formatWaDisplay(merged.brand.wa);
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

    async function loadState() {
        let remoteConfig = null;
        try {
            const res = await fetch('./data/site-config.json?t=' + Date.now(), { cache: 'no-store' });
            if (res.ok) {
                remoteConfig = await res.json();
            }
        } catch {
            // Offline or opened via file:// - fall back gracefully
        }

        const local = readLocalState();
        const remoteTime = Date.parse(remoteConfig?.meta?.updatedAt || '') || 0;
        const localTime = Date.parse(local?.meta?.updatedAt || '') || 0;

        // Priority: local owner edits if newer or present without remote update;
        // if remote file was re-uploaded with a newer updatedAt timestamp, use remote
        // while keeping local orders intact.
        if (local && remoteConfig && remoteTime > localTime) {
            const merged = normalizeState(remoteConfig);
            if (Array.isArray(local.orders) && local.orders.length > 0) {
                const seen = new Set(merged.orders.map(o => o.code));
                const localOnly = local.orders.filter(o => !seen.has(o.code));
                merged.orders = [...localOnly, ...merged.orders];
            }
            return { state: merged, source: 'remote-updated', remoteConfig };
        }

        if (local) {
            return { state: normalizeState(local), source: 'local', remoteConfig };
        }
        if (remoteConfig) {
            return { state: normalizeState(remoteConfig), source: 'remote', remoteConfig };
        }
        return { state: normalizeState(FALLBACK_STATE), source: 'fallback', remoteConfig: null };
    }

    const syncChannel = typeof BroadcastChannel !== 'undefined'
        ? new BroadcastChannel(SYNC_CHANNEL_NAME)
        : null;

    function saveState(state, origin) {
        const next = normalizeState(state);
        next.meta.updatedAt = new Date().toISOString();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        if (syncChannel) {
            syncChannel.postMessage({ type: 'state-updated', origin: origin || 'app', updatedAt: next.meta.updatedAt });
        }
        return next;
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
        normalizeState,
        loadState,
        saveState,
        clearLocalState,
        onExternalStateChange,
        showToast,
        initDialogLightDismissFallback,
        initPwa,
        downloadFile
    };
})(window);
