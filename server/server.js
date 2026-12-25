// Balaji Pet Shop & Dog Kennel — Express Backend
// Features:
// 1. JSON-file admin auth with salted scrypt password hashing (NO database).
// 2. Protected catalog CRUD (data/catalog.json) & image uploads (images/uploads/).
// 3. Protected reviews CRUD (data/reviews.json) & optional Google Business Profile proxy.
// 4. Blocks direct static access to private files (data/admin.json, server/, .env).

const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

let google = null;
try { ({ google } = require('googleapis')); } catch {}

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const UPLOAD_DIR = path.join(ROOT, 'images', 'uploads');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');
const CATALOG_FILE = path.join(DATA_DIR, 'catalog.json');
const CATEGORIES_FILE = path.join(DATA_DIR, 'categories.json');
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json');
const SECRET_FILE = path.join(__dirname, '.session_secret');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Load or persist HMAC session secret (never exposed publicly)
function getSessionSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 24) {
    return process.env.SESSION_SECRET;
  }
  if (fs.existsSync(SECRET_FILE)) {
    const existing = fs.readFileSync(SECRET_FILE, 'utf8').trim();
    if (existing.length >= 32) return existing;
  }
  const generated = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(SECRET_FILE, generated, { mode: 0o600 });
  return generated;
}
const SESSION_SECRET = getSessionSecret();
const COOKIE_NAME = 'balaji_admin_session';

// Ensure admin.json exists
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  if (typeof password !== 'string' || !salt || !expectedHash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function ensureAdminFile() {
  if (!fs.existsSync(ADMIN_FILE)) {
    const email = (process.env.ADMIN_EMAIL || 'admin@balajipetshop.com').trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || 'BalajiAdmin@2026';
    const { salt, hash } = hashPassword(password);
    writeJsonAtomic(ADMIN_FILE, {
      email,
      algorithm: 'scrypt',
      keyLength: 64,
      passwordSalt: salt,
      passwordHash: hash,
      tokenVersion: 1,
      updatedAt: new Date().toISOString()
    });
  }
}

function readJson(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath, data) {
  const tmp = filePath + '.tmp.' + process.pid + '.' + Date.now();
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, filePath);
}

ensureAdminFile();

// Basic security headers
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Block direct static access to private/sensitive paths
app.use((req, res, next) => {
  const raw = decodeURIComponent(req.path || '').replace(/\\/g, '/').toLowerCase();
  const p = path.posix.normalize(raw);
  if (
    p.includes('admin.json') ||
    p.startsWith('/server') ||
    p.includes('/.env') ||
    p.includes('/.session_secret') ||
    p.startsWith('/node_modules') ||
    p.endsWith('.tmp')
  ) {
    return res.status(404).send('Not Found');
  }
  next();
});

app.use(express.json({ limit: '8mb' }));

// Parse cookies safely
function parseCookies(req) {
  const out = {};
  const header = req.headers.cookie || '';
  header.split(';').forEach(pair => {
    const idx = pair.indexOf('=');
    if (idx === -1) return;
    const key = pair.slice(0, idx).trim();
    const val = decodeURIComponent(pair.slice(idx + 1).trim());
    out[key] = val;
  });
  return out;
}

function signToken(payloadObj) {
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data || !data.exp || Date.now() > data.exp) return null;
    const admin = readJson(ADMIN_FILE, null);
    if (!admin) return null;
    if (data.email !== admin.email || data.tv !== (admin.tokenVersion || 1)) return null;
    return data;
  } catch {
    return null;
  }
}

function setSessionCookie(req, res, admin) {
  const token = signToken({
    email: admin.email,
    tv: admin.tokenVersion || 1,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7 // 7 days
  });
  const isHttps = req.secure || String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${60 * 60 * 24 * 7}${isHttps ? '; Secure' : ''}`
  );
}

function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`);
}

function requireAdmin(req, res, next) {
  const cookies = parseCookies(req);
  const session = verifyToken(cookies[COOKIE_NAME]);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  req.adminSession = session;
  next();
}

// In-memory login rate limiter (max 10 failed attempts / 15 min per IP)
const loginAttempts = new Map();
function checkRateLimit(ip) {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) return { allowed: true };
  if (entry.count >= 10) return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  return { allowed: true };
}
function recordFailure(ip) {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    entry.count++;
  }
}
function clearFailures(ip) { loginAttempts.delete(ip); }

// Safe image upload from base64 data URI
function saveUploadedImage(dataUrl, prefix = 'item') {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const buf = Buffer.from(match[2], 'base64');
  if (buf.length > 4 * 1024 * 1024) {
    throw new Error('Image must be 4 MB or smaller.');
  }
  const safePrefix = String(prefix).replace(/[^a-z0-9_-]/gi, '').slice(0, 24) || 'img';
  const filename = `${safePrefix}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, filename), buf);
  return `images/uploads/${filename}`;
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || ('item-' + Date.now());
}

function readCategories() {
  const list = readJson(CATEGORIES_FILE, []);
  return Array.isArray(list) ? list : [];
}

function getCategoryMap() {
  const map = {};
  readCategories().forEach(c => { map[c.slug] = c; });
  return map;
}

// ==============================
// CATEGORIES ROUTES (Dynamic)
// ==============================
app.get('/api/categories', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(readCategories());
});

app.post('/api/admin/categories', requireAdmin, (req, res) => {
  try {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Category name is required.' });

    const categories = readCategories();
    const slug = slugify(body.slug || name);
    if (categories.some(c => c.slug === slug)) {
      return res.status(409).json({ error: `A category with slug "${slug}" already exists.` });
    }

    let img = String(body.img || '').trim();
    if (body.imageData) {
      img = saveUploadedImage(body.imageData, 'cat-' + slug);
    }
    if (!img) img = 'images/hero-pets.jpg';

    const newCategory = {
      slug,
      name,
      shortName: String(body.shortName || name).trim().slice(0, 24),
      subtitle: String(body.subtitle || 'Browse listings & inquire').trim(),
      href: `category.html?cat=${encodeURIComponent(slug)}`,
      img,
      countSuffix: String(body.countSuffix || 'Items').trim(),
      builtIn: false
    };

    categories.push(newCategory);
    writeJsonAtomic(CATEGORIES_FILE, categories);
    res.status(201).json(newCategory);
  } catch (err) {
    res.status(400).json({ error: err.message || 'Could not create category.' });
  }
});

app.delete('/api/admin/categories/:slug', requireAdmin, (req, res) => {
  const slug = String(req.params.slug || '').trim().toLowerCase();
  const categories = readCategories();
  const target = categories.find(c => c.slug === slug);
  if (!target) return res.status(404).json({ error: 'Category not found.' });
  if (target.builtIn) {
    return res.status(400).json({ error: 'Core built-in categories cannot be deleted. You can only delete custom categories you added.' });
  }

  const removeItems = req.query.removeItems === 'true';
  const items = readJson(CATALOG_FILE, []);
  const matchingCount = items.filter(i => i.category === slug).length;

  if (matchingCount > 0 && !removeItems) {
    return res.status(409).json({
      error: `This category contains ${matchingCount} item(s). Confirm deletion to also remove its items.`,
      itemCount: matchingCount
    });
  }

  const nextCategories = categories.filter(c => c.slug !== slug);
  writeJsonAtomic(CATEGORIES_FILE, nextCategories);

  let removedItemsCount = 0;
  if (removeItems && matchingCount > 0) {
    const nextItems = items.filter(i => i.category !== slug);
    removedItemsCount = items.length - nextItems.length;
    writeJsonAtomic(CATALOG_FILE, nextItems);
  }

  res.json({ ok: true, slug, removedItemsCount });
});

// ==============================
// ADMIN AUTH ROUTES
// ==============================
app.post('/api/admin/login', (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return res.status(429).json({ error: `Too many failed attempts. Try again in ${rate.retryAfterSec}s.` });
  }

  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const admin = readJson(ADMIN_FILE, null);
  if (!admin) return res.status(500).json({ error: 'Admin configuration is missing.' });

  const emailMatch = email === String(admin.email || '').trim().toLowerCase();
  const passMatch = verifyPassword(password, admin.passwordSalt, admin.passwordHash);

  if (!emailMatch || !passMatch) {
    recordFailure(ip);
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  clearFailures(ip);
  setSessionCookie(req, res, admin);
  res.json({ ok: true, email: admin.email, updatedAt: admin.updatedAt });
});

app.post('/api/admin/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/admin/me', requireAdmin, (_req, res) => {
  const admin = readJson(ADMIN_FILE, null);
  res.json({ authenticated: true, email: admin.email, updatedAt: admin.updatedAt });
});

app.post('/api/admin/change-password', requireAdmin, (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');
  const newEmail = req.body?.newEmail ? String(req.body.newEmail).trim().toLowerCase() : null;

  const admin = readJson(ADMIN_FILE, null);
  if (!admin) return res.status(500).json({ error: 'Admin configuration is missing.' });

  if (!verifyPassword(currentPassword, admin.passwordSalt, admin.passwordHash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  if (newPassword.length < 4) {
    return res.status(400).json({ error: 'New password must be at least 4 characters long.' });
  }

  if (newEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const { salt, hash } = hashPassword(newPassword);
  const updated = {
    email: newEmail || admin.email,
    algorithm: 'scrypt',
    keyLength: 64,
    passwordSalt: salt,
    passwordHash: hash,
    tokenVersion: (admin.tokenVersion || 1) + 1,
    updatedAt: new Date().toISOString()
  };

  writeJsonAtomic(ADMIN_FILE, updated);
  setSessionCookie(req, res, updated);
  res.json({ ok: true, email: updated.email, updatedAt: updated.updatedAt, message: 'Password updated and stored securely as a salted scrypt hash in data/admin.json.' });
});

// ==============================
// CATALOG ROUTES
// ==============================
app.get('/api/catalog', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const items = readJson(CATALOG_FILE, []);
  res.json(Array.isArray(items) ? items : []);
});

app.post('/api/admin/catalog', requireAdmin, (req, res) => {
  try {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const category = String(body.category || '').trim().toLowerCase();
    const catMap = getCategoryMap();
    if (!name) return res.status(400).json({ error: 'Item name is required.' });
    if (!catMap[category]) return res.status(400).json({ error: 'Select a valid category.' });

    const items = readJson(CATALOG_FILE, []);
    let id = slugify(body.id || name);
    if (items.some(i => i.id === id)) {
      id = `${id}-${crypto.randomBytes(2).toString('hex')}`;
    }

    let img = String(body.img || '').trim();
    if (body.imageData) {
      img = saveUploadedImage(body.imageData, id);
    }
    if (!img) img = 'images/hero-pets.jpg';

    const groups = Array.isArray(body.groups)
      ? body.groups.map(g => String(g).trim().toLowerCase()).filter(Boolean)
      : String(body.groups || '').split(',').map(g => g.trim().toLowerCase()).filter(Boolean);

    const highlights = Array.isArray(body.highlights)
      ? body.highlights.filter(h => Array.isArray(h) && h[0] && h[1]).map(([k, v]) => [String(k).trim(), String(v).trim()])
      : [];

    const bullets = Array.isArray(body.bullets)
      ? body.bullets.map(b => String(b).trim()).filter(Boolean)
      : String(body.bullets || '').split('\n').map(b => b.trim()).filter(Boolean);

    const newItem = {
      id,
      name,
      category,
      categoryLabel: catMap[category].shortName || catMap[category].name,
      img,
      groups,
      searchTerms: String(body.searchTerms || `${name} ${category} ${groups.join(' ')}`).trim().toLowerCase(),
      highlights,
      desc: String(body.desc || '').trim(),
      bullets,
      inStock: body.inStock !== false
    };

    items.unshift(newItem);
    writeJsonAtomic(CATALOG_FILE, items);
    res.status(201).json(newItem);
  } catch (err) {
    res.status(400).json({ error: err.message || 'Could not add item.' });
  }
});

app.put('/api/admin/catalog/:id', requireAdmin, (req, res) => {
  try {
    const id = req.params.id;
    const items = readJson(CATALOG_FILE, []);
    const idx = items.findIndex(i => i.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Item not found.' });

    const body = req.body || {};
    const existing = items[idx];
    const catMap = getCategoryMap();
    const category = body.category && catMap[body.category] ? body.category : existing.category;

    let img = body.img !== undefined ? String(body.img).trim() : existing.img;
    if (body.imageData) {
      img = saveUploadedImage(body.imageData, id);
    }

    const groups = body.groups !== undefined
      ? (Array.isArray(body.groups) ? body.groups : String(body.groups).split(',')).map(g => String(g).trim().toLowerCase()).filter(Boolean)
      : existing.groups;

    const bullets = body.bullets !== undefined
      ? (Array.isArray(body.bullets) ? body.bullets : String(body.bullets).split('\n')).map(b => String(b).trim()).filter(Boolean)
      : existing.bullets;

    const highlights = body.highlights !== undefined && Array.isArray(body.highlights)
      ? body.highlights.filter(h => Array.isArray(h) && h[0] && h[1]).map(([k, v]) => [String(k).trim(), String(v).trim()])
      : existing.highlights;

    items[idx] = {
      ...existing,
      name: body.name !== undefined ? String(body.name).trim() : existing.name,
      category,
      categoryLabel: (catMap[category] && (catMap[category].shortName || catMap[category].name)) || existing.categoryLabel,
      img: img || existing.img,
      groups,
      searchTerms: body.searchTerms !== undefined ? String(body.searchTerms).trim().toLowerCase() : existing.searchTerms,
      desc: body.desc !== undefined ? String(body.desc).trim() : existing.desc,
      highlights,
      bullets,
      inStock: body.inStock !== undefined ? Boolean(body.inStock) : existing.inStock
    };

    writeJsonAtomic(CATALOG_FILE, items);
    res.json(items[idx]);
  } catch (err) {
    res.status(400).json({ error: err.message || 'Could not update item.' });
  }
});

app.delete('/api/admin/catalog/:id', requireAdmin, (req, res) => {
  const id = req.params.id;
  const items = readJson(CATALOG_FILE, []);
  const next = items.filter(i => i.id !== id);
  if (next.length === items.length) return res.status(404).json({ error: 'Item not found.' });
  writeJsonAtomic(CATALOG_FILE, next);
  res.json({ ok: true, id });
});

// ==============================
// REVIEWS ROUTES
// ==============================
app.get('/api/reviews', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const data = readJson(REVIEWS_FILE, { summary: {}, reviews: [] });
  res.json(data);
});

app.post('/api/admin/reviews', requireAdmin, (req, res) => {
  try {
    const body = req.body || {};
    const author = String(body.author || '').trim();
    const text = String(body.text || '').trim();
    const rating = Math.max(1, Math.min(5, Number(body.rating) || 5));
    if (!author || !text) return res.status(400).json({ error: 'Reviewer name and review text are required.' });

    const data = readJson(REVIEWS_FILE, { summary: {}, reviews: [] });
    if (!Array.isArray(data.reviews)) data.reviews = [];

    const images = [];
    if (body.imageData) {
      const saved = saveUploadedImage(body.imageData, 'review');
      if (saved) images.push(saved);
    }
    if (body.imageUrl && String(body.imageUrl).trim()) {
      images.push(String(body.imageUrl).trim());
    }

    const review = {
      id: 'rev-' + Date.now() + '-' + crypto.randomBytes(2).toString('hex'),
      author,
      rating,
      date: String(body.date || new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short' })).trim(),
      source: String(body.source || 'Google Maps').trim(),
      text,
      images,
      reply: String(body.reply || '').trim()
    };

    data.reviews.unshift(review);
    writeJsonAtomic(REVIEWS_FILE, data);
    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ error: err.message || 'Could not save review.' });
  }
});

app.delete('/api/admin/reviews/:id', requireAdmin, (req, res) => {
  const id = req.params.id;
  const data = readJson(REVIEWS_FILE, { summary: {}, reviews: [] });
  const before = (data.reviews || []).length;
  data.reviews = (data.reviews || []).filter(r => r.id !== id);
  if (data.reviews.length === before) return res.status(404).json({ error: 'Review not found.' });
  writeJsonAtomic(REVIEWS_FILE, data);
  res.json({ ok: true, id });
});

// Optional live Google Business Profile Reviews proxy (preserved from v3)
const googleRequired = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REFRESH_TOKEN', 'GOOGLE_ACCOUNT_ID', 'GOOGLE_LOCATION_ID'];
const googleMissing = googleRequired.filter(k => !process.env[k]);

app.get('/api/google-reviews', async (req, res) => {
  res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
  if (googleMissing.length || !google) {
    return res.status(503).json({ error: 'Google Business Profile API is not configured yet. Missing: ' + googleMissing.join(', ') });
  }
  try {
    const auth = new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET);
    auth.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
    const { token } = await auth.getAccessToken();
    if (!token) throw new Error('No access token returned.');
    const parent = `accounts/${encodeURIComponent(process.env.GOOGLE_ACCOUNT_ID)}/locations/${encodeURIComponent(process.env.GOOGLE_LOCATION_ID)}`;
    const endpoint = new URL(`https://mybusiness.googleapis.com/v4/${parent}/reviews`);
    endpoint.searchParams.set('pageSize', '50');
    endpoint.searchParams.set('orderBy', 'updateTime desc');
    if (req.query.pageToken) endpoint.searchParams.set('pageToken', String(req.query.pageToken));
    const upstream = await fetch(endpoint, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return res.status(502).json({ error: payload.error?.message || `Google API returned ${upstream.status}` });
    res.json({
      averageRating: payload.averageRating ?? null,
      totalReviewCount: payload.totalReviewCount ?? null,
      reviews: payload.reviews || [],
      nextPageToken: payload.nextPageToken || null
    });
  } catch (err) {
    console.error('Google reviews error:', err.message);
    res.status(502).json({ error: 'Could not retrieve Google reviews.' });
  }
});

app.get('/health', (_req, res) => res.json({
  ok: true,
  googleReviewsConfigured: googleMissing.length === 0 && Boolean(google),
  authStore: 'data/admin.json (scrypt)'
}));

// Static public assets
app.use(express.static(ROOT, {
  dotfiles: 'deny',
  index: ['index.html']
}));

app.listen(PORT, () => {
  console.log(`Balaji Pet Shop website & Admin API running at http://localhost:${PORT}`);
});
