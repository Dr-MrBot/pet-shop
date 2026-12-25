// Static-hosting (GitHub Pages) client-side admin adapter.
// Stores credentials as a salted SHA-256 JSON record in localStorage (zero database).
// On localhost / Node.js hosting, the real Express backend (/api/*) is used instead.
(function (global) {
  const IS_STATIC = /\.github\.io$/i.test(location.hostname || '');
  const AUTH_KEY = 'balaji_gh_admin_json_v1';
  const SESSION_KEY = 'balaji_gh_admin_session_v1';
  const CATALOG_KEY = 'balaji_gh_catalog_v1';
  const CATEGORIES_KEY = 'balaji_gh_categories_v1';
  const REVIEWS_KEY = 'balaji_gh_reviews_v1';

  const DEFAULT_AUTH = {
    email: 'admin@gmail.com',
    algorithm: 'sha256',
    salt: '479b7a479b40e658753a8812799d9e55',
    hash: '7324a4e5f94d2650f87c34095f9ae9176f9694b7e76b8a73cc1e001b68f64dff',
    tokenVersion: 1,
    updatedAt: '2026-12-25T06:33:00.000Z'
  };

  function toHex(buf) {
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function randomSaltHex() {
    const arr = new Uint8Array(16);
    crypto.getRandomValues(arr);
    return toHex(arr);
  }

  async function sha256Hex(str) {
    const data = new TextEncoder().encode(str);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return toHex(buf);
  }

  function readLS(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }

  function writeLS(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getAuthRecord() {
    return readLS(AUTH_KEY, DEFAULT_AUTH);
  }

  function getSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      const auth = getAuthRecord();
      if (s && s.email === auth.email && s.tv === (auth.tokenVersion || 1) && Date.now() < s.exp) {
        return s;
      }
      return null;
    } catch { return null; }
  }

  function setSession(auth) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      email: auth.email,
      tv: auth.tokenVersion || 1,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7
    }));
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  function slugify(str) {
    return String(str || '').toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || ('item-' + Date.now());
  }

  async function seedFromFile(lsKey, url, fallback) {
    const cached = readLS(lsKey, null);
    if (cached !== null) return cached;
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) return await res.json();
    } catch {}
    return fallback;
  }

  function fakeResponse(status, body) {
    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => body
    };
  }

  function downloadJsonFile(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 300);
  }

  async function handleRequest(url, options = {}) {
    const method = String(options.method || 'GET').toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const parsed = new URL(url, location.origin);
    const p = parsed.pathname;

    // AUTH
    if (p === '/api/admin/login' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const auth = getAuthRecord();
      const hash = await sha256Hex(`${auth.salt}:${password}`);
      if (email !== String(auth.email).toLowerCase() || hash !== auth.hash) {
        return fakeResponse(401, { error: 'Invalid email or password.' });
      }
      setSession(auth);
      return fakeResponse(200, { ok: true, email: auth.email, updatedAt: auth.updatedAt });
    }

    if (p === '/api/admin/logout' && method === 'POST') {
      clearSession();
      return fakeResponse(200, { ok: true });
    }

    if (p === '/api/admin/me' && method === 'GET') {
      const s = getSession();
      if (!s) return fakeResponse(401, { error: 'Authentication required.' });
      const auth = getAuthRecord();
      return fakeResponse(200, { authenticated: true, email: auth.email, updatedAt: auth.updatedAt });
    }

    if (p === '/api/admin/change-password' && method === 'POST') {
      const s = getSession();
      if (!s) return fakeResponse(401, { error: 'Authentication required.' });
      const auth = getAuthRecord();
      const curHash = await sha256Hex(`${auth.salt}:${String(body.currentPassword || '')}`);
      if (curHash !== auth.hash) return fakeResponse(400, { error: 'Current password is incorrect.' });
      const newPassword = String(body.newPassword || '');
      if (newPassword.length < 4) return fakeResponse(400, { error: 'New password must be at least 4 characters long.' });
      const newEmail = body.newEmail ? String(body.newEmail).trim().toLowerCase() : auth.email;
      const newSalt = randomSaltHex();
      const newHash = await sha256Hex(`${newSalt}:${newPassword}`);
      const updated = {
        email: newEmail,
        algorithm: 'sha256',
        salt: newSalt,
        hash: newHash,
        tokenVersion: (auth.tokenVersion || 1) + 1,
        updatedAt: new Date().toISOString()
      };
      writeLS(AUTH_KEY, updated);
      setSession(updated);
      return fakeResponse(200, {
        ok: true,
        email: updated.email,
        updatedAt: updated.updatedAt,
        message: 'Password updated and stored as a salted SHA-256 hash in browser JSON storage.'
      });
    }

    // PUBLIC GETS
    if (p === '/api/categories' && method === 'GET') {
      return fakeResponse(200, await seedFromFile(CATEGORIES_KEY, 'data/categories.json', []));
    }
    if (p === '/api/catalog' && method === 'GET') {
      return fakeResponse(200, await seedFromFile(CATALOG_KEY, 'data/catalog.json', []));
    }
    if (p === '/api/reviews' && method === 'GET') {
      return fakeResponse(200, await seedFromFile(REVIEWS_KEY, 'data/reviews.json', { summary: {}, reviews: [] }));
    }

    // All mutations require static session
    if (!getSession()) return fakeResponse(401, { error: 'Authentication required.' });

    // CATEGORIES CRUD
    if (p === '/api/admin/categories' && method === 'POST') {
      const cats = await seedFromFile(CATEGORIES_KEY, 'data/categories.json', []);
      const name = String(body.name || '').trim();
      if (!name) return fakeResponse(400, { error: 'Category name is required.' });
      const slug = slugify(body.slug || name);
      if (cats.some(c => c.slug === slug)) return fakeResponse(409, { error: 'Category already exists.' });
      const newCat = {
        slug,
        name,
        shortName: String(body.shortName || name).trim().slice(0, 24),
        subtitle: String(body.subtitle || 'Browse listings & inquire').trim(),
        href: `category.html?cat=${encodeURIComponent(slug)}`,
        img: body.imageData || String(body.img || '').trim() || 'images/hero-pets.jpg',
        countSuffix: 'Items',
        builtIn: false
      };
      cats.push(newCat);
      writeLS(CATEGORIES_KEY, cats);
      return fakeResponse(201, newCat);
    }

    if (p.startsWith('/api/admin/categories/') && method === 'DELETE') {
      const slug = decodeURIComponent(p.split('/').pop()).toLowerCase();
      const cats = await seedFromFile(CATEGORIES_KEY, 'data/categories.json', []);
      const target = cats.find(c => c.slug === slug);
      if (!target) return fakeResponse(404, { error: 'Category not found.' });
      if (target.builtIn) return fakeResponse(400, { error: 'Core built-in categories cannot be deleted.' });
      const removeItems = parsed.searchParams.get('removeItems') === 'true';
      const items = await seedFromFile(CATALOG_KEY, 'data/catalog.json', []);
      const count = items.filter(i => i.category === slug).length;
      if (count > 0 && !removeItems) return fakeResponse(409, { error: `Contains ${count} item(s). Confirm deletion.` });
      writeLS(CATEGORIES_KEY, cats.filter(c => c.slug !== slug));
      if (removeItems && count > 0) writeLS(CATALOG_KEY, items.filter(i => i.category !== slug));
      return fakeResponse(200, { ok: true, slug });
    }

    // CATALOG CRUD
    if (p === '/api/admin/catalog' && method === 'POST') {
      const items = await seedFromFile(CATALOG_KEY, 'data/catalog.json', []);
      const cats = await seedFromFile(CATEGORIES_KEY, 'data/categories.json', []);
      const catObj = cats.find(c => c.slug === body.category);
      const name = String(body.name || '').trim();
      if (!name || !catObj) return fakeResponse(400, { error: 'Name and valid category are required.' });
      let id = slugify(name);
      if (items.some(i => i.id === id)) id += '-' + Math.floor(Math.random() * 900 + 100);
      const newItem = {
        id,
        name,
        category: body.category,
        categoryLabel: catObj.shortName || catObj.name,
        img: body.imageData || String(body.img || '').trim() || 'images/hero-pets.jpg',
        groups: String(body.groups || '').split(',').map(g => g.trim().toLowerCase()).filter(Boolean),
        searchTerms: `${name} ${body.category} ${body.groups || ''}`.toLowerCase(),
        highlights: [],
        desc: String(body.desc || '').trim(),
        bullets: String(body.bullets || '').split('\n').map(b => b.trim()).filter(Boolean),
        inStock: true
      };
      items.unshift(newItem);
      writeLS(CATALOG_KEY, items);
      return fakeResponse(201, newItem);
    }

    if (p.startsWith('/api/admin/catalog/') && method === 'PUT') {
      const id = decodeURIComponent(p.split('/').pop());
      const items = await seedFromFile(CATALOG_KEY, 'data/catalog.json', []);
      const idx = items.findIndex(i => i.id === id);
      if (idx === -1) return fakeResponse(404, { error: 'Item not found.' });
      const cats = await seedFromFile(CATEGORIES_KEY, 'data/categories.json', []);
      const catObj = cats.find(c => c.slug === body.category);
      const ex = items[idx];
      items[idx] = {
        ...ex,
        name: body.name !== undefined ? String(body.name).trim() : ex.name,
        category: catObj ? body.category : ex.category,
        categoryLabel: catObj ? (catObj.shortName || catObj.name) : ex.categoryLabel,
        img: body.imageData || (body.img ? String(body.img).trim() : ex.img),
        groups: body.groups !== undefined ? String(body.groups).split(',').map(g => g.trim().toLowerCase()).filter(Boolean) : ex.groups,
        desc: body.desc !== undefined ? String(body.desc).trim() : ex.desc,
        bullets: body.bullets !== undefined ? String(body.bullets).split('\n').map(b => b.trim()).filter(Boolean) : ex.bullets
      };
      writeLS(CATALOG_KEY, items);
      return fakeResponse(200, items[idx]);
    }

    if (p.startsWith('/api/admin/catalog/') && method === 'DELETE') {
      const id = decodeURIComponent(p.split('/').pop());
      const items = await seedFromFile(CATALOG_KEY, 'data/catalog.json', []);
      writeLS(CATALOG_KEY, items.filter(i => i.id !== id));
      return fakeResponse(200, { ok: true, id });
    }

    // REVIEWS CRUD
    if (p === '/api/admin/reviews' && method === 'POST') {
      const data = await seedFromFile(REVIEWS_KEY, 'data/reviews.json', { summary: {}, reviews: [] });
      const author = String(body.author || '').trim();
      const text = String(body.text || '').trim();
      if (!author || !text) return fakeResponse(400, { error: 'Name and review text are required.' });
      const images = [];
      if (body.imageData) images.push(body.imageData);
      if (body.imageUrl) images.push(String(body.imageUrl).trim());
      const review = {
        id: 'rev-' + Date.now(),
        author,
        rating: Math.max(1, Math.min(5, Number(body.rating) || 5)),
        date: String(body.date || 'Today').trim(),
        source: String(body.source || 'Google Maps').trim(),
        text,
        images,
        reply: String(body.reply || '').trim()
      };
      data.reviews = Array.isArray(data.reviews) ? [review, ...data.reviews] : [review];
      writeLS(REVIEWS_KEY, data);
      return fakeResponse(201, review);
    }

    if (p.startsWith('/api/admin/reviews/') && method === 'DELETE') {
      const id = decodeURIComponent(p.split('/').pop());
      const data = await seedFromFile(REVIEWS_KEY, 'data/reviews.json', { summary: {}, reviews: [] });
      data.reviews = (data.reviews || []).filter(r => r.id !== id);
      writeLS(REVIEWS_KEY, data);
      return fakeResponse(200, { ok: true, id });
    }

    return fakeResponse(404, { error: 'Route not supported in static mode.' });
  }

  global.BalajiStaticAPI = {
    IS_STATIC,
    CATALOG_KEY,
    CATEGORIES_KEY,
    REVIEWS_KEY,
    AUTH_KEY,
    readLS,
    fetch: (url, opts) => IS_STATIC ? handleRequest(url, opts) : window.fetch(url, opts),
    exportAll: async () => {
      const catalog = await seedFromFile(CATALOG_KEY, 'data/catalog.json', []);
      const categories = await seedFromFile(CATEGORIES_KEY, 'data/categories.json', []);
      const reviews = await seedFromFile(REVIEWS_KEY, 'data/reviews.json', { summary: {}, reviews: [] });
      downloadJsonFile('catalog.json', catalog);
      setTimeout(() => downloadJsonFile('categories.json', categories), 250);
      setTimeout(() => downloadJsonFile('reviews.json', reviews), 500);
    },
    resetLocalDrafts: () => {
      localStorage.removeItem(CATALOG_KEY);
      localStorage.removeItem(CATEGORIES_KEY);
      localStorage.removeItem(REVIEWS_KEY);
    }
  };
})(window);
