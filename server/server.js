// Secure server-side Google Business Profile reviews proxy.
// Keep OAuth credentials in environment variables; never expose them in frontend files.
const express = require('express');
const { google } = require('googleapis');
const path = require('path');
require('dotenv').config();

const app = express();
app.disable('x-powered-by');

const PORT = process.env.PORT || 3000;
const PUBLIC_ROOT = path.resolve(__dirname, '..');
const ALLOWED_FILES = new Set([
  'index.html',
  'dogs.html',
  'cats.html',
  'food.html',
  'accessories.html',
  'details.html',
  'admin.html',
  'category.css',
  'category.js'
]);
const STAR_MAP = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };

const required = [
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GOOGLE_REFRESH_TOKEN',
  'GOOGLE_ACCOUNT_ID',
  'GOOGLE_LOCATION_ID'
];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.warn('Google Reviews proxy disabled. Missing env vars:', missing.join(', '));
}

app.use((_req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Serve ONLY allowlisted public assets (never expose /server, .env, or docs).
app.use('/images', express.static(path.join(PUBLIC_ROOT, 'images'), {
  dotfiles: 'deny',
  fallthrough: false,
  maxAge: '7d'
}));

app.get('/data/products.json', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.sendFile(path.join(PUBLIC_ROOT, 'data', 'products.json'));
});

app.get('/', (_req, res) => {
  res.sendFile(path.join(PUBLIC_ROOT, 'index.html'));
});

app.get('/:file', (req, res, next) => {
  const name = req.params.file;
  if (ALLOWED_FILES.has(name)) {
    return res.sendFile(path.join(PUBLIC_ROOT, name));
  }
  return next();
});

function normalizeRating(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.max(0, Math.min(5, Math.round(value)));
  }
  if (typeof value === 'string') {
    const upper = value.trim().toUpperCase();
    if (STAR_MAP[upper]) return STAR_MAP[upper];
    const num = Number(upper);
    if (Number.isFinite(num)) return Math.max(0, Math.min(5, Math.round(num)));
  }
  return null;
}

app.get('/api/google-reviews', async (req, res) => {
  if (missing.length) {
    res.set('Cache-Control', 'no-store');
    return res.status(503).json({
      error: 'Google reviews are not configured on this server yet.'
    });
  }

  const rawPageToken = req.query.pageToken;
  let pageToken = '';
  if (rawPageToken !== undefined) {
    if (typeof rawPageToken !== 'string' || rawPageToken.length > 512) {
      res.set('Cache-Control', 'no-store');
      return res.status(400).json({ error: 'Invalid pageToken parameter.' });
    }
    pageToken = rawPageToken.trim();
  }

  try {
    const auth = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET
    );
    auth.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
    const { token } = await auth.getAccessToken();
    if (!token) throw new Error('Google authorization did not return an access token.');

    const parent = `accounts/${encodeURIComponent(process.env.GOOGLE_ACCOUNT_ID)}/locations/${encodeURIComponent(process.env.GOOGLE_LOCATION_ID)}`;
    const endpoint = new URL(`https://mybusiness.googleapis.com/v4/${parent}/reviews`);
    endpoint.searchParams.set('pageSize', '50');
    endpoint.searchParams.set('orderBy', 'updateTime desc');
    if (pageToken) endpoint.searchParams.set('pageToken', pageToken);

    const upstream = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error('Google API error:', upstream.status, payload.error?.message);
      res.set('Cache-Control', 'no-store');
      const status = upstream.status === 401 || upstream.status === 403 ? 502 : upstream.status;
      return res.status(status).json({
        error: 'Could not retrieve Google reviews right now. Please try again later.'
      });
    }

    const reviews = Array.isArray(payload.reviews)
      ? payload.reviews.map((r) => ({ ...r, starRating: normalizeRating(r.starRating) }))
      : [];

    res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    res.json({
      averageRating: typeof payload.averageRating === 'number' ? payload.averageRating : null,
      totalReviewCount: typeof payload.totalReviewCount === 'number' ? payload.totalReviewCount : null,
      reviews,
      nextPageToken: payload.nextPageToken || null
    });
  } catch (err) {
    console.error('Google reviews error:', err.message);
    res.set('Cache-Control', 'no-store');
    res.status(502).json({
      error: 'Could not retrieve Google reviews. Check the Business Profile API access and server credentials.'
    });
  }
});

app.get('/health', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ ok: true, googleReviewsConfigured: missing.length === 0 });
});

app.use((_req, res) => {
  res.status(404).send('Not found');
});

app.listen(PORT, () => console.log(`Balaji Pet Shop website running on port ${PORT}`));
