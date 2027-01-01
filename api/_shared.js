'use strict';

const { createHash, timingSafeEqual } = require('node:crypto');

const ATTEMPT_WINDOW_MS = 60 * 1000;
const MAX_ATTEMPTS = 12;
const failedAttempts = new Map();

function sendJson(res, status, payload, extraHeaders) {
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        ...(extraHeaders || {})
    });
    res.end(JSON.stringify(payload));
}

function readJsonBody(req, maxBytes) {
    return new Promise((resolve, reject) => {
        let size = 0;
        const chunks = [];
        req.on('data', (chunk) => {
            size += chunk.length;
            if (size > maxBytes) {
                req.pause();
                reject(Object.assign(new Error('Data terlalu besar untuk diterbitkan.'), { status: 413 }));
                return;
            }
            chunks.push(chunk);
        });
        req.on('end', () => {
            try {
                resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
            } catch {
                reject(Object.assign(new Error('Format JSON tidak valid.'), { status: 400 }));
            }
        });
        req.on('error', reject);
    });
}

function clientKey(req) {
    const forwarded = req.headers['x-forwarded-for'];
    const raw = Array.isArray(forwarded) ? forwarded[0] : String(forwarded || '');
    const ip = raw.split(',')[0].trim();
    return ip || 'unknown';
}

function isRateLimited(key) {
    const entry = failedAttempts.get(key);
    if (!entry) return false;
    if (entry.resetAt <= Date.now()) {
        failedAttempts.delete(key);
        return false;
    }
    return entry.count >= MAX_ATTEMPTS;
}

function recordFailedAttempt(key) {
    const now = Date.now();
    const entry = failedAttempts.get(key);
    if (!entry || entry.resetAt <= now) {
        if (failedAttempts.size > 500) failedAttempts.clear();
        failedAttempts.set(key, { count: 1, resetAt: now + ATTEMPT_WINDOW_MS });
        return;
    }
    entry.count += 1;
}

function clearAttempts(key) {
    failedAttempts.delete(key);
}

function configuredOwnerPin() {
    const pin = process.env.OWNER_PIN;
    return typeof pin === 'string' ? pin.trim() : '';
}

function pinMatches(provided, expected) {
    const a = createHash('sha256').update(String(provided || '')).digest();
    const b = createHash('sha256').update(String(expected || '')).digest();
    return timingSafeEqual(a, b);
}

function authorizeOwner(req) {
    const expected = configuredOwnerPin();
    if (!expected) {
        return {
            ok: false,
            status: 503,
            error: 'not_configured',
            message: 'OWNER_PIN belum diatur di Environment Variables proyek Vercel.'
        };
    }
    const key = clientKey(req);
    if (isRateLimited(key)) {
        return {
            ok: false,
            status: 429,
            error: 'rate_limited',
            message: 'Terlalu banyak percobaan PIN. Coba lagi dalam 1 menit.'
        };
    }
    const provided = req.headers['x-owner-pin'];
    if (typeof provided !== 'string' || !pinMatches(provided, expected)) {
        recordFailedAttempt(key);
        return {
            ok: false,
            status: 401,
            error: 'unauthorized',
            message: 'PIN pemilik tidak cocok dengan OWNER_PIN di Vercel.'
        };
    }
    clearAttempts(key);
    return { ok: true };
}

module.exports = {
    sendJson,
    readJsonBody,
    clientKey,
    isRateLimited,
    recordFailedAttempt,
    clearAttempts,
    configuredOwnerPin,
    pinMatches,
    authorizeOwner
};
