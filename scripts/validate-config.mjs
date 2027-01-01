#!/usr/bin/env node
/*
 * Validator konfigurasi GawaiTrans.
 * Memeriksa data/site-config.json, manifest PWA, daftar aset service worker,
 * dan file wajib sebelum perubahan di-deploy.
 *
 * Jalankan: node scripts/validate-config.mjs [path/ke/site-config.json]
 * Butuh Node.js 18+ (tanpa dependensi eksternal).
 */

import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const configArg = process.argv[2];
const configPath = configArg ? resolve(process.cwd(), configArg) : resolve(rootDir, 'data/site-config.json');
const configLabel = configArg || 'data/site-config.json';

const errors = [];
const warnings = [];
const fail = (message) => errors.push(message);
const warn = (message) => warnings.push(message);

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isText = (value) => typeof value === 'string' && value.trim().length > 0;
const isMoney = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const isId = (value) => typeof value === 'number' && Number.isFinite(value);

function checkUniqueIds(items, label) {
    const seen = new Set();
    items.forEach((item, index) => {
        const path = `${label}[${index}]`;
        if (!isObject(item)) {
            fail(`${path} harus berupa object.`);
            return;
        }
        if (!isId(item.id)) {
            fail(`${path}.id wajib berupa angka unik (contoh 7 atau 1767225600000).`);
            return;
        }
        const key = String(item.id);
        if (seen.has(key)) fail(`${path}.id "${key}" duplikat — gunakan id yang unik.`);
        seen.add(key);
    });
}

function checkLocalAsset(value, label) {
    if (typeof value !== 'string' || !value.trim()) return;
    if (/^https?:\/\//i.test(value) || /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(value)) return;
    if (!value.startsWith('./') && !value.startsWith('/')) {
        fail(`${label} harus berupa path lokal (./...), URL http(s), atau data URL gambar.`);
        return;
    }
    const abs = resolve(rootDir, value.replace(/^\.?\//, ''));
    if (!existsSync(abs)) fail(`${label} menunjuk ke "${value}", tetapi file tersebut tidak ditemukan.`);
}

function validateConfig(data) {
    if (!isObject(data)) {
        fail('Isi file harus berupa object JSON.');
        return;
    }

    // meta
    if (!isObject(data.meta)) {
        fail('meta wajib berupa object.');
    } else {
        if (!isText(data.meta.updatedAt) || Number.isNaN(Date.parse(data.meta.updatedAt))) {
            fail('meta.updatedAt wajib diisi tanggal ISO 8601 (contoh "2027-01-01T08:00:00.000Z") agar sinkronisasi data benar.');
        }
    }

    // auth
    const pin = isObject(data.auth) ? data.auth.adminPin : undefined;
    if (pin === undefined || pin === null || String(pin).trim() === '') {
        fail('auth.adminPin wajib diisi.');
    } else {
        const pinText = String(pin).trim();
        if (pinText.length < 4) fail('auth.adminPin minimal 4 digit.');
        if (!/^\d+$/.test(pinText)) warn('auth.adminPin sebaiknya hanya berisi angka.');
        if (pinText === '1234') warn('auth.adminPin masih PIN bawaan "1234" — ganti sebelum produksi.');
    }

    // brand
    if (!isObject(data.brand)) {
        fail('brand wajib berupa object.');
    } else {
        const brand = data.brand;
        if (!isText(brand.name)) fail('brand.name wajib diisi.');
        const waDigits = String(brand.wa ?? '').replace(/\D/g, '');
        if (waDigits.length < 9 || waDigits.length > 15) {
            fail('brand.wa wajib berisi nomor WhatsApp yang valid (contoh "6281234567890").');
        }
        if (brand.logo !== undefined) checkLocalAsset(brand.logo, 'brand.logo');
        else warn('brand.logo tidak diisi — aplikasi memakai logo bawaan.');
        ['subtitle', 'heroTitle', 'heroDesc', 'footerDesc', 'copyright'].forEach((key) => {
            if (!isText(brand[key])) warn(`brand.${key} kosong.`);
        });
    }

    // departures
    if (!Array.isArray(data.departures) || data.departures.length === 0) {
        fail('departures wajib berisi minimal 1 jadwal keberangkatan.');
    } else {
        data.departures.forEach((time, index) => {
            if (!isText(time)) fail(`departures[${index}] harus berupa teks jadwal.`);
        });
    }

    // routes
    if (!Array.isArray(data.routes) || data.routes.length === 0) {
        fail('routes wajib berisi minimal 1 rute.');
    } else {
        checkUniqueIds(data.routes, 'routes');
        data.routes.forEach((route, index) => {
            if (!isObject(route)) return;
            const path = `routes[${index}]`;
            if (!isText(route.name)) fail(`${path}.name wajib diisi.`);
            if (!isMoney(route.price)) fail(`${path}.price wajib berupa angka >= 0.`);
            else if (route.price === 0) warn(`${path}.price bernilai 0 — pastikan rute gratis memang disengaja.`);
            if (!isText(route.est)) warn(`${path}.est (estimasi durasi) kosong.`);
            if (route.armada !== undefined && typeof route.armada !== 'string') fail(`${path}.armada harus berupa teks.`);
            if (route.active !== undefined && typeof route.active !== 'boolean') fail(`${path}.active harus true atau false.`);
            if (route.active === undefined) warn(`${path}.active tidak diisi — aplikasi menganggapnya aktif.`);
        });
        if (!data.routes.some((route) => isObject(route) && route.active !== false)) {
            fail('Minimal 1 rute harus aktif (active: true) agar bisa dipesan penumpang.');
        }
    }

    // charterOptions
    if (!Array.isArray(data.charterOptions) || data.charterOptions.length === 0) {
        fail('charterOptions wajib berisi minimal 1 opsi layanan charter.');
    } else {
        checkUniqueIds(data.charterOptions, 'charterOptions');
        data.charterOptions.forEach((option, index) => {
            if (!isObject(option)) return;
            const path = `charterOptions[${index}]`;
            if (!isText(option.name)) fail(`${path}.name wajib diisi.`);
            if (option.estPrice === undefined) warn(`${path}.estPrice tidak diisi — dianggap 0 (tanya admin).`);
            else if (!isMoney(option.estPrice)) fail(`${path}.estPrice wajib berupa angka >= 0 (0 = minta penawaran).`);
        });
    }

    // cargoRates
    if (!isObject(data.cargoRates)) {
        fail('cargoRates wajib berupa object.');
    } else {
        const cargo = data.cargoRates;
        if (!(typeof cargo.baseThresholdKg === 'number' && Number.isFinite(cargo.baseThresholdKg) && cargo.baseThresholdKg > 0)) {
            fail('cargoRates.baseThresholdKg wajib berupa angka > 0.');
        }
        if (!isMoney(cargo.extraPerKg)) {
            fail('cargoRates.extraPerKg wajib berupa angka >= 0.');
        }
        if (!Array.isArray(cargo.types) || cargo.types.length === 0) {
            fail('cargoRates.types wajib berisi minimal 1 jenis paket.');
        } else {
            checkUniqueIds(cargo.types, 'cargoRates.types');
            cargo.types.forEach((type, index) => {
                if (!isObject(type)) return;
                const path = `cargoRates.types[${index}]`;
                if (!isText(type.name)) fail(`${path}.name wajib diisi.`);
                if (!isMoney(type.rate) || type.rate === 0) fail(`${path}.rate wajib berupa angka > 0.`);
            });
        }
    }

    // tours
    if (!Array.isArray(data.tours)) {
        fail('tours wajib berupa array (boleh kosong).');
    } else {
        checkUniqueIds(data.tours, 'tours');
        data.tours.forEach((tour, index) => {
            if (!isObject(tour)) return;
            const path = `tours[${index}]`;
            if (!isText(tour.title)) fail(`${path}.title wajib diisi.`);
            if (!isMoney(tour.price)) fail(`${path}.price wajib berupa angka >= 0 (harga per peserta).`);
            if (!isText(tour.duration)) warn(`${path}.duration kosong.`);
            if (!isText(tour.category)) {
                fail(`${path}.category wajib diisi ("Nusantara" atau "Kalbar").`);
            } else if (!['Nusantara', 'Kalbar'].includes(tour.category)) {
                warn(`${path}.category "${tour.category}" bukan "Nusantara" atau "Kalbar" — paket hanya muncul di filter Semua.`);
            }
            if (!isText(tour.desc)) warn(`${path}.desc kosong.`);
        });
    }

    // hotels
    if (!Array.isArray(data.hotels)) {
        fail('hotels wajib berupa array (boleh kosong).');
    } else {
        checkUniqueIds(data.hotels, 'hotels');
        data.hotels.forEach((hotel, index) => {
            if (!isObject(hotel)) return;
            const path = `hotels[${index}]`;
            if (!isText(hotel.name)) fail(`${path}.name wajib diisi.`);
            if (!isText(hotel.city)) fail(`${path}.city wajib diisi.`);
            if (!isMoney(hotel.price)) fail(`${path}.price wajib berupa angka >= 0 (harga per malam).`);
            if (hotel.rating === undefined || String(hotel.rating).trim() === '') warn(`${path}.rating kosong.`);
            if (!isText(hotel.desc)) warn(`${path}.desc kosong.`);
        });
    }

    // affiliate
    if (!isObject(data.affiliate)) {
        fail('affiliate wajib berupa object.');
    } else {
        const aff = data.affiliate;
        ['badge', 'title', 'desc', 'code'].forEach((key) => {
            if (!isText(aff[key])) warn(`affiliate.${key} kosong.`);
        });
        ['flightUrl', 'hotelUrl'].forEach((key) => {
            if (!isText(aff[key]) || !/^https?:\/\//i.test(aff[key])) {
                fail(`affiliate.${key} wajib berupa URL http(s) yang lengkap.`);
            }
        });
    }

    // info
    if (!isObject(data.info)) {
        fail('info wajib berupa object.');
    } else {
        ['about', 'terms', 'contact'].forEach((key) => {
            if (!isText(data.info[key])) fail(`info.${key} wajib diisi.`);
        });
    }

    // bookedSeats
    if (!Array.isArray(data.bookedSeats)) {
        fail('bookedSeats wajib berupa array (boleh kosong).');
    } else {
        const seenSeats = new Set();
        data.bookedSeats.forEach((seat, index) => {
            if (!Number.isInteger(seat) || seat < 1 || seat > 6) {
                fail(`bookedSeats[${index}] harus berupa nomor kursi bulat 1–6.`);
                return;
            }
            if (seenSeats.has(seat)) fail(`bookedSeats: kursi ${seat} tercantum lebih dari sekali.`);
            seenSeats.add(seat);
        });
    }

    // orders
    if (!Array.isArray(data.orders)) {
        fail('orders wajib berupa array (kosongkan [] di file publik).');
    } else {
        if (data.orders.length > 0) {
            warn('orders di file publik berisi data pesanan. Jalankan Download site-config.json dari dashboard agar orders dikosongkan (lindungi data pelanggan).');
        }
        data.orders.forEach((order, index) => {
            const path = `orders[${index}]`;
            if (!isObject(order)) {
                fail(`${path} harus berupa object.`);
                return;
            }
            if (!isText(order.code)) fail(`${path}.code wajib diisi.`);
            if (!['TIKET', 'RESI'].includes(order.type)) fail(`${path}.type wajib "TIKET" atau "RESI".`);
            if (!isText(order.status)) warn(`${path}.status kosong.`);
        });
    }

    // reviews
    if (!Array.isArray(data.reviews)) {
        fail('reviews wajib berupa array (boleh kosong).');
    } else {
        const seenReviewIds = new Set();
        data.reviews.forEach((review, index) => {
            const path = `reviews[${index}]`;
            if (!isObject(review)) {
                fail(`${path} harus berupa object.`);
                return;
            }
            if (!isText(review.name)) fail(`${path}.name wajib diisi.`);
            if (!isText(review.message)) fail(`${path}.message wajib diisi.`);
            if (typeof review.rating !== 'number' || !Number.isFinite(review.rating) || review.rating < 1 || review.rating > 5) {
                fail(`${path}.rating wajib berupa angka 1–5.`);
            }
            if (!isId(review.id)) {
                fail(`${path}.id wajib berupa angka unik.`);
            } else {
                const key = String(review.id);
                if (seenReviewIds.has(key)) fail(`${path}.id "${key}" duplikat.`);
                seenReviewIds.add(key);
            }
            if (!isText(review.date)) warn(`${path}.date kosong.`);
            if (!isText(review.category)) warn(`${path}.category kosong.`);
        });
    }
}

function validateRepoFiles() {
    const requiredFiles = [
        'index.html',
        'admin.html',
        'config.js',
        'sw.js',
        'offline.html',
        'manifest.json',
        'manifest-admin.json',
        'vercel.json'
    ];
    requiredFiles.forEach((file) => {
        if (!existsSync(resolve(rootDir, file))) fail(`File wajib "${file}" tidak ditemukan.`);
    });

    ['manifest.json', 'manifest-admin.json'].forEach((file) => {
        const abs = resolve(rootDir, file);
        if (!existsSync(abs)) return;
        let manifest;
        try {
            manifest = JSON.parse(readFileSync(abs, 'utf8'));
        } catch (error) {
            fail(`${file} bukan JSON valid: ${error.message}`);
            return;
        }
        (manifest.icons || []).forEach((icon) => {
            const src = String(icon.src || '');
            if (!src.startsWith('./') && !src.startsWith('/')) return;
            if (!existsSync(resolve(rootDir, src.replace(/^\.?\//, '')))) {
                fail(`${file}: ikon "${src}" tidak ditemukan di folder assets.`);
            }
        });
    });

    const swPath = resolve(rootDir, 'sw.js');
    if (existsSync(swPath)) {
        const sw = readFileSync(swPath, 'utf8');
        const block = sw.match(/const CORE_ASSETS = \[([\s\S]*?)\];/);
        if (!block) {
            warn('sw.js: daftar CORE_ASSETS tidak ditemukan — cek konfigurasi cache offline.');
        } else {
            for (const match of block[1].matchAll(/'([^']+)'/g)) {
                const asset = match[1];
                if (!asset.startsWith('./') || asset === './') continue;
                if (!existsSync(resolve(rootDir, asset.slice(2)))) {
                    fail(`sw.js CORE_ASSETS: "${asset}" tidak ditemukan — instalasi service worker akan gagal.`);
                }
            }
        }
    }
}

let config = null;
if (!existsSync(configPath)) {
    fail(`File konfigurasi "${configLabel}" tidak ditemukan.`);
} else {
    try {
        config = JSON.parse(readFileSync(configPath, 'utf8'));
    } catch (error) {
        fail(`${configLabel} bukan JSON valid: ${error.message}`);
    }
}

if (config !== null) validateConfig(config);
validateRepoFiles();

console.log(`Validator GawaiTrans — ${configLabel}`);
console.log('-'.repeat(48));

if (config && isObject(config)) {
    const count = (items) => (Array.isArray(items) ? items.length : 0);
    console.log(
        `Ringkasan: ${count(config.routes)} rute, ${count(config.charterOptions)} charter, ` +
        `${count(config.cargoRates?.types)} jenis kargo, ${count(config.tours)} paket wisata, ` +
        `${count(config.hotels)} hotel, ${count(config.reviews)} ulasan, ${count(config.orders)} pesanan.`
    );
}

warnings.forEach((message) => console.log(`[peringatan] ${message}`));
errors.forEach((message) => console.log(`[error]     ${message}`));

console.log('-'.repeat(48));
if (errors.length > 0) {
    console.log(`GAGAL: ${errors.length} error, ${warnings.length} peringatan. Perbaiki error sebelum deploy.`);
    process.exitCode = 1;
} else if (warnings.length > 0) {
    console.log(`LULUS dengan ${warnings.length} peringatan. Tidak ada error.`);
} else {
    console.log('LULUS: konfigurasi dan aset PWA valid.');
}
