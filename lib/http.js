// Shared helpers for the API functions. Uses plain Node req/res so it runs
// the same on Vercel and in the local dev server.

export const CACHE_FOREVER = 'public, max-age=31536000, s-maxage=31536000, immutable';
export const CACHE_DAY = 'public, max-age=3600, s-maxage=86400';
export const NO_CACHE = 'no-store';

function setCommonHeaders(res, cache) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', cache);
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

export function sendJson(res, status, body, cache = NO_CACHE) {
  setCommonHeaders(res, cache);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

export function sendError(res, code, message) {
  sendJson(res, code, { status: 'error', code, message });
}

export function sendBody(res, contentType, body, cache) {
  setCommonHeaders(res, cache);
  res.statusCode = 200;
  res.setHeader('Content-Type', contentType);
  res.end(body);
}

/** Query params from the URL, merged with Vercel's req.query when present. */
export function getQuery(req) {
  const url = new URL(req.url, 'http://localhost');
  return { ...Object.fromEntries(url.searchParams), ...(req.query ?? {}) };
}

/** "https://your-site.vercel.app" — used to build icon links. */
export function getBaseUrl(req) {
  const proto = String(req.headers['x-forwarded-proto'] ?? 'http').split(',')[0].trim();
  const host = req.headers['x-forwarded-host'] ?? req.headers.host ?? 'localhost';
  return `${proto}://${host}`;
}

/**
 * Wraps a handler with method checks and a safety net for unexpected errors.
 * Returns true if the request was already answered (OPTIONS / wrong method).
 */
export function handle(fn) {
  return async function handler(req, res) {
    if (req.method === 'OPTIONS') {
      setCommonHeaders(res, NO_CACHE);
      res.statusCode = 204;
      return res.end();
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, OPTIONS');
      return sendError(res, 405, 'Only GET requests are supported.');
    }
    try {
      await fn(req, res, getQuery(req));
    } catch (err) {
      console.error(err);
      sendError(res, 500, 'Something went wrong on our side. Please try again.');
    }
  };
}
