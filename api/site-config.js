'use strict';

const { put, get, del } = require('@vercel/blob');
const { sendJson, readJsonBody, authorizeOwner } = require('./_shared');
const DEFAULT_CONFIG = require('../data/site-config.json');

const BLOB_PATHNAME = 'site-config.json';
const MAX_BODY_BYTES = 1024 * 1024;

function hasBlobStorage() {
    return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function publicView(config) {
    const view = { ...(config || {}) };
    delete view.auth;
    view.orders = [];
    return view;
}

function validateConfig(config) {
    if (!config || typeof config !== 'object' || Array.isArray(config)) {
        return 'Format data tidak valid.';
    }
    if (!config.brand || typeof config.brand !== 'object' || Array.isArray(config.brand)) {
        return 'Data brand tidak valid.';
    }
    const arrayFields = ['routes', 'departures', 'charterOptions', 'tours', 'hotels', 'bookedSeats', 'reviews'];
    for (const field of arrayFields) {
        if (!Array.isArray(config[field])) return `Data ${field} harus berupa daftar.`;
    }
    if (config.fleet !== undefined && !Array.isArray(config.fleet)) {
        return 'Data fleet harus berupa daftar.';
    }
    if (config.promos !== undefined && !Array.isArray(config.promos)) {
        return 'Data promos harus berupa daftar.';
    }
    const objectFields = ['meta', 'info', 'affiliate', 'cargoRates'];
    for (const field of objectFields) {
        if (!config[field] || typeof config[field] !== 'object' || Array.isArray(config[field])) {
            return `Data ${field} tidak valid.`;
        }
    }
    if (!Array.isArray(config.cargoRates.types)) return 'Data cargoRates.types harus berupa daftar.';
    return null;
}

function buildStoredConfig(input) {
    const config = {
        meta: { ...input.meta, updatedAt: new Date().toISOString() },
        brand: input.brand,
        info: input.info,
        affiliate: input.affiliate,
        cargoRates: input.cargoRates,
        departures: input.departures,
        routes: input.routes,
        charterOptions: input.charterOptions,
        fleet: Array.isArray(input.fleet) && input.fleet.length ? input.fleet : DEFAULT_CONFIG.fleet,
        tours: input.tours,
        hotels: input.hotels,
        promos: Array.isArray(input.promos) ? input.promos : [],
        bookedSeats: input.bookedSeats,
        reviews: input.reviews,
        orders: []
    };
    delete config.meta.pendingPublish;
    delete config.meta.publishedAt;
    return config;
}

async function readStoredConfig() {
    const result = await get(BLOB_PATHNAME, { access: 'private' });
    if (!result) return null;
    const text = await new Response(result.stream).text();
    const config = JSON.parse(text);
    return config && typeof config === 'object' ? config : null;
}

async function handleGet(req, res) {
    if (hasBlobStorage()) {
        try {
            const stored = await readStoredConfig();
            if (stored) return sendJson(res, 200, publicView(stored), { 'X-Config-Source': 'cloud' });
        } catch (error) {
            console.error('[site-config] Gagal membaca data produksi:', error);
        }
    }
    sendJson(res, 200, publicView(DEFAULT_CONFIG), { 'X-Config-Source': 'default' });
}

async function handlePost(req, res) {
    const auth = authorizeOwner(req);
    if (!auth.ok) return sendJson(res, auth.status, { error: auth.error, message: auth.message });

    if (!hasBlobStorage()) {
        return sendJson(res, 503, {
            error: 'storage_not_configured',
            message: 'Penyimpanan cloud (Vercel Blob) belum terhubung ke proyek ini.'
        });
    }

    let input;
    try {
        input = await readJsonBody(req, MAX_BODY_BYTES);
    } catch (error) {
        return sendJson(res, error.status || 400, {
            error: 'invalid_body',
            message: error.message || 'Data tidak valid.'
        });
    }

    const validationError = validateConfig(input);
    if (validationError) {
        return sendJson(res, 400, { error: 'invalid_config', message: validationError });
    }

    const config = buildStoredConfig(input);
    try {
        await put(BLOB_PATHNAME, JSON.stringify(config), {
            access: 'private',
            contentType: 'application/json; charset=utf-8',
            addRandomSuffix: false,
            allowOverwrite: true
        });
    } catch (error) {
        console.error('[site-config] Gagal menyimpan data produksi:', error);
        return sendJson(res, 500, {
            error: 'storage_failed',
            message: 'Gagal menyimpan data ke penyimpanan cloud.'
        });
    }

    sendJson(res, 200, { ok: true, updatedAt: config.meta.updatedAt });
}

async function handleDelete(req, res) {
    const auth = authorizeOwner(req);
    if (!auth.ok) return sendJson(res, auth.status, { error: auth.error, message: auth.message });

    if (!hasBlobStorage()) {
        return sendJson(res, 503, {
            error: 'storage_not_configured',
            message: 'Penyimpanan cloud (Vercel Blob) belum terhubung ke proyek ini.'
        });
    }

    try {
        await del(BLOB_PATHNAME);
    } catch (error) {
        // Reset dianggap berhasil bila data produksi memang sudah tidak ada
        const existing = await get(BLOB_PATHNAME, { access: 'private' }).catch(() => null);
        if (existing) {
            console.error('[site-config] Gagal mereset data produksi:', error);
            return sendJson(res, 500, {
                error: 'storage_failed',
                message: 'Gagal mereset data di penyimpanan cloud.'
            });
        }
    }

    sendJson(res, 200, { ok: true });
}

module.exports = async function handler(req, res) {
    if (req.method === 'GET' || req.method === 'HEAD') return handleGet(req, res);
    if (req.method === 'POST') return handlePost(req, res);
    if (req.method === 'DELETE') return handleDelete(req, res);
    sendJson(res, 405, { error: 'method_not_allowed' }, { Allow: 'GET, POST, DELETE' });
};
