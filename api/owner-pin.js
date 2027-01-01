'use strict';

const {
    sendJson,
    readJsonBody,
    clientKey,
    isRateLimited,
    recordFailedAttempt,
    clearAttempts,
    configuredOwnerPin,
    pinMatches
} = require('./_shared');

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') {
        return sendJson(res, 405, { error: 'method_not_allowed' }, { Allow: 'POST' });
    }

    const expected = configuredOwnerPin();
    if (!expected) {
        return sendJson(res, 200, { configured: false, valid: false });
    }

    const key = clientKey(req);
    if (isRateLimited(key)) {
        return sendJson(res, 429, { configured: true, valid: false, error: 'rate_limited' });
    }

    let body;
    try {
        body = await readJsonBody(req, 2048);
    } catch (error) {
        return sendJson(res, error.status || 400, { configured: true, valid: false, error: 'invalid_body' });
    }

    const pin = typeof body.pin === 'string' ? body.pin.trim() : '';
    if (!pin || !pinMatches(pin, expected)) {
        recordFailedAttempt(key);
        return sendJson(res, 200, { configured: true, valid: false });
    }

    clearAttempts(key);
    sendJson(res, 200, { configured: true, valid: true });
};
