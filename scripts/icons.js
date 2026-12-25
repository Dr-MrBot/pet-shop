// Shared UI utilities, SVG icons, contact popover, global search, toast & favourites
(function (global) {
  const SHOP = {
    name: 'Balaji Pet Shop & Dog Kennel',
    shortName: 'Balaji Pet Shop',
    city: 'Lucknow',
    address: 'Jafar Khera, Krishna Nagar, Alambagh, Lucknow, UP 226023',
    phoneDisplay: '+91 77558 40778',
    phoneHref: 'tel:+917755840778',
    waNumber: '917755840778',
    waHref: 'https://wa.me/917755840778',
    igHref: 'https://www.instagram.com/balaji_pet_shop_?bqrl=d3A1NGo2cm4wZTF0',
    mapsHref: 'https://www.google.com/maps/place/Balaji+Pet+Shop+%26+Dog+Kennel+-+Lucknow/@26.8015918,80.89549,17z/data=!3m1!4b1!4m6!3m5!1s0x399bff05517da66f:0x37e5e98409e3827d!8m2!3d26.8015918!4d80.89549!16s%2Fg%2F11ssj_lg_m'
  };

  const ICONS = {
    paw: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><ellipse cx="6.2" cy="9.5" rx="2" ry="2.6"/><ellipse cx="10.1" cy="6.3" rx="2" ry="2.7"/><ellipse cx="14.4" cy="6.3" rx="2" ry="2.7"/><ellipse cx="18.1" cy="9.5" rx="2" ry="2.6"/><path d="M12.2 11c-3.1 0-5.7 2.3-5.7 5.1 0 1.8 1.4 3 3.4 3 1 0 1.6-.4 2.3-.4s1.3.4 2.3.4c2 0 3.4-1.2 3.4-3 0-2.8-2.6-5.1-5.7-5.1z"/></svg>',
    search: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>',
    phone: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.89.33 1.76.62 2.6a2 2 0 0 1-.45 2.11L8 9.91a16 16 0 0 0 6.09 6.09l1.48-1.27a2 2 0 0 1 2.11-.45c.84.29 1.71.5 2.6.62A2 2 0 0 1 22 16.92z"/></svg>',
    menu: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    close: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    heart: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
    arrowRight: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
    arrowLeft: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m6 6-6-6 6-6"/></svg>',
    message: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
    mapPin: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    star: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.4l2.92 5.91 6.53.95-4.73 4.6 1.12 6.5L12 17.27 6.16 20.36l1.12-6.5-4.73-4.6 6.53-.95L12 2.4z"/></svg>',
    starOutline: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2.4l2.92 5.91 6.53.95-4.73 4.6 1.12 6.5L12 17.27 6.16 20.36l1.12-6.5-4.73-4.6 6.53-.95L12 2.4z"/></svg>',
    lock: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    shieldCheck: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>',
    clock: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    whatsapp: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.1 2.5A9.5 9.5 0 0 0 4 16.9L2.6 21.5l4.8-1.3a9.5 9.5 0 1 0 4.7-17.7zm0 17.4c-1.5 0-3-.4-4.3-1.2l-.3-.2-2.8.8.8-2.7-.2-.3a7.9 7.9 0 1 1 6.8 3.6zm4.3-5.9c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.8.9-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.3 0-.4.1-.5l.4-.4c.1-.1.2-.3.3-.4.1-.2 0-.3 0-.4-.1-.1-.5-1.3-.7-1.8-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3 1 2.5c.1.2 1.7 2.5 4 3.5 1.5.6 2.1.7 2.8.6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1-.1-.1-.2-.2-.5-.3z"/></svg>',
    instagram: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    plus: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    trash: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14"/></svg>',
    edit: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    logout: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
    key: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L21 8l-3-3"/></svg>',
    truck: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9m10 0h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>',
    scissors: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/></svg>',
    bowl: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11h18a8 8 0 0 1-8 8h-2a8 8 0 0 1-8-8Z"/><path d="M7 11V7a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v4"/></svg>',
    headphones: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>',
    sparkles: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>',
    check: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    external: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/></svg>',
    grid: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>',
    home: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    dog: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 5.172C10 3.782 8.423 2.679 6.5 3c-2.823.47-4.113 6.006-4 7 .08.703 1.725 1.722 3.656 1 1.261-.472 1.96-1.45 2.344-2.5M14.267 5.172c0-1.39 1.577-2.493 3.5-2.172 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5"/><path d="M8 14v.5M16 14v.5M11.25 16.25h1.5L12 17l-.75-.75Z"/><path d="M4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444c0-1.061-.162-2.2-.493-3.309"/></svg>',
    cat: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3.1-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z"/><path d="M8 14v.5M16 14v.5M11.25 16.25h1.5L12 17l-.75-.75Z"/></svg>',
    bone: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z"/></svg>',
    tag: '<svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1" fill="currentColor"/></svg>'
  };

  // Favourites persisted in localStorage
  const FAV_KEY = 'balaji_pet_shop_favs_v1';
  function getFavs() {
    try { return new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]')); }
    catch { return new Set(); }
  }
  function saveFavs(set) {
    try { localStorage.setItem(FAV_KEY, JSON.stringify([...set])); } catch {}
  }
  function toggleFav(id) {
    const set = getFavs();
    const added = !set.has(id);
    if (added) set.add(id); else set.delete(id);
    saveFavs(set);
    return added;
  }

  // Toast helper
  let toastBox = null;
  function toast(message, type = '') {
    if (!toastBox) {
      toastBox = document.createElement('div');
      toastBox.className = 'toast-container';
      toastBox.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastBox);
    }
    const el = document.createElement('div');
    el.className = 'toast' + (type ? ' ' + type : '');
    el.textContent = message;
    toastBox.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.2s'; setTimeout(() => el.remove(), 220); }, 2800);
  }

  const IS_STATIC_GH_PAGES = /\.github\.io$/i.test(location.hostname || '');

  // Fetch catalog with graceful fallback from API -> localStorage draft (on GH Pages) -> static JSON
  async function loadCatalog() {
    if (IS_STATIC_GH_PAGES) {
      try {
        const draft = localStorage.getItem('balaji_gh_catalog_v1');
        if (draft) {
          const parsed = JSON.parse(draft);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {}
    }
    const urls = IS_STATIC_GH_PAGES ? ['data/catalog.json'] : ['/api/catalog', 'data/catalog.json'];
    for (const url of urls) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) return data;
          if (data && Array.isArray(data.items)) return data.items;
        }
      } catch {}
    }
    return [];
  }

  // Fetch dynamic categories with fallback from API -> localStorage draft (on GH Pages) -> static JSON
  async function loadCategories() {
    if (IS_STATIC_GH_PAGES) {
      try {
        const draft = localStorage.getItem('balaji_gh_categories_v1');
        if (draft) {
          const parsed = JSON.parse(draft);
          if (Array.isArray(parsed) && parsed.length) return parsed;
        }
      } catch {}
    }
    const urls = IS_STATIC_GH_PAGES ? ['data/categories.json'] : ['/api/categories', 'data/categories.json'];
    for (const url of urls) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length) return data;
        }
      } catch {}
    }
    return [
      { slug: 'dogs', name: 'Dogs & Puppies', shortName: 'Dogs', subtitle: 'Healthy & family-friendly', href: 'dogs.html', img: 'images/Dogs/02_Golden_Retriever.jpg', countSuffix: 'Breeds', builtIn: true },
      { slug: 'cats', name: 'Cats & Kittens', shortName: 'Cats', subtitle: 'Gentle & affectionate', href: 'cats.html', img: 'images/Cats/01_Persian_Cat.jpg', countSuffix: 'Breeds', builtIn: true },
      { slug: 'food', name: 'Pet Food', shortName: 'Food', subtitle: 'Balanced daily nutrition', href: 'food.html', img: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=700&q=80', countSuffix: 'Items', builtIn: true },
      { slug: 'accessories', name: 'Accessories', shortName: 'Accessories', subtitle: 'Beds, toys, collars & more', href: 'accessories.html', img: 'https://images.unsplash.com/photo-1541599540903-216a46ca1dc0?auto=format&fit=crop&w=700&q=80', countSuffix: 'Items', builtIn: true }
    ];
  }

  // Render stars as clean SVG
  function renderStars(count) {
    const n = Math.max(0, Math.min(5, Math.round(Number(count) || 0)));
    return ICONS.star.repeat(n) + ICONS.starOutline.repeat(5 - n);
  }

  function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, s => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[s]));
  }

  // Mount unified sticky glass header
  function mountHeader(activePage) {
    const mount = document.getElementById('site-header');
    if (!mount) return;
    const pages = [
      { id: 'home', href: 'index.html', label: 'Home' },
      { id: 'dogs', href: 'dogs.html', label: 'Dogs' },
      { id: 'cats', href: 'cats.html', label: 'Cats' },
      { id: 'food', href: 'food.html', label: 'Food' },
      { id: 'accessories', href: 'accessories.html', label: 'Accessories' }
    ];

    mount.className = 'site-header';
    mount.innerHTML = `
      <div class="container">
        <div class="nav-shell">
          <a href="index.html" class="brand" aria-label="${SHOP.name} home">
            <span class="brand-mark">${ICONS.paw}</span>
            <span class="brand-text">
              <span class="brand-name">Balaji Pet Shop</span>
              <span class="brand-sub">&amp; Dog Kennel · <span>${SHOP.city}</span></span>
            </span>
          </a>

          <nav class="nav-links" aria-label="Main navigation">
            ${pages.map(p => `<a href="${p.href}"${activePage === p.id ? ' aria-current="page"' : ''}>${p.label}</a>`).join('')}
          </nav>

          <div class="nav-actions">
            <button type="button" class="icon-btn" id="hdr-search-toggle" aria-expanded="false" aria-label="Search pets and products">${ICONS.search}</button>
            <button type="button" class="btn btn-primary btn-contact-nav" id="hdr-contact-toggle" aria-expanded="false" aria-controls="hdr-contact-popover">
              ${ICONS.phone}
              <span class="contact-label">Contact Us</span>
            </button>
            <button type="button" class="icon-btn menu-button" id="hdr-menu-toggle" aria-expanded="false" aria-label="Toggle navigation menu">${ICONS.menu}</button>
          </div>

          <div class="contact-popover" id="hdr-contact-popover" aria-hidden="true">
            <div class="contact-popover-head">
              <span class="head-icon">${ICONS.phone}</span>
              <div>
                <strong>How can we help you?</strong>
                <span>Reach Balaji Pet Shop directly</span>
              </div>
            </div>
            <div class="contact-options">
              <a class="contact-option" href="${SHOP.phoneHref}">
                <span class="opt-icon opt-call">${ICONS.phone}</span>
                <span class="opt-copy"><strong>Call Us</strong><small>${SHOP.phoneDisplay} · Open 24 hours</small></span>
                ${ICONS.arrowRight}
              </a>
              <a class="contact-option" href="${SHOP.waHref}" target="_blank" rel="noopener noreferrer">
                <span class="opt-icon opt-wa">${ICONS.whatsapp}</span>
                <span class="opt-copy"><strong>WhatsApp Chat</strong><small>Instant inquiry &amp; photos</small></span>
                ${ICONS.arrowRight}
              </a>
              <a class="contact-option" href="${SHOP.mapsHref}" target="_blank" rel="noopener noreferrer">
                <span class="opt-icon opt-map">${ICONS.mapPin}</span>
                <span class="opt-copy"><strong>Visit Our Shop</strong><small>Alambagh, Lucknow</small></span>
                ${ICONS.arrowRight}
              </a>
            </div>
            <div class="contact-popover-foot">Alambagh · Krishna Nagar · Lucknow</div>
          </div>
        </div>

        <div class="search-panel" id="hdr-search-panel">
          <div class="search-bar">
            ${ICONS.search}
            <input type="search" id="hdr-search-input" placeholder="Search Labrador, Persian cat, Pedigree, toys..." aria-label="Search full catalog"/>
          </div>
          <div class="search-results" id="hdr-search-results" hidden></div>
        </div>

        <nav class="mobile-menu" id="hdr-mobile-menu" aria-label="Mobile navigation">
          ${pages.map(p => `<a href="${p.href}"${activePage === p.id ? ' aria-current="page"' : ''}>${p.label}</a>`).join('')}
          <a href="#contact" id="hdr-mobile-contact">Contact</a>
        </nav>
      </div>
    `;

    // Wire popover, mobile menu, and global search
    const contactBtn = document.getElementById('hdr-contact-toggle');
    const contactPop = document.getElementById('hdr-contact-popover');
    const menuBtn = document.getElementById('hdr-menu-toggle');
    const mobileMenu = document.getElementById('hdr-mobile-menu');
    const searchBtn = document.getElementById('hdr-search-toggle');
    const searchPanel = document.getElementById('hdr-search-panel');
    const searchInput = document.getElementById('hdr-search-input');
    const searchResults = document.getElementById('hdr-search-results');
    const mobileContact = document.getElementById('hdr-mobile-contact');

    function setContact(open) {
      contactPop.classList.toggle('open', open);
      contactPop.setAttribute('aria-hidden', String(!open));
      contactBtn.setAttribute('aria-expanded', String(open));
    }

    contactBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setContact(!contactPop.classList.contains('open'));
    });

    if (mobileContact) {
      mobileContact.addEventListener('click', (e) => {
        e.preventDefault();
        mobileMenu.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        setContact(true);
      });
    }

    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = mobileMenu.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });

    let cachedCatalog = null;
    searchBtn.addEventListener('click', async () => {
      const open = searchPanel.classList.toggle('open');
      searchBtn.setAttribute('aria-expanded', String(open));
      if (open) {
        searchInput.focus();
        if (!cachedCatalog) cachedCatalog = await loadCatalog();
      }
    });

    searchInput.addEventListener('input', async () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) { searchResults.hidden = true; searchResults.innerHTML = ''; return; }
      if (!cachedCatalog) cachedCatalog = await loadCatalog();
      const matches = cachedCatalog.filter(item =>
        (item.name + ' ' + item.categoryLabel + ' ' + (item.searchTerms || '') + ' ' + (item.desc || '')).toLowerCase().includes(q)
      ).slice(0, 8);

      searchResults.hidden = false;
      if (!matches.length) {
        searchResults.innerHTML = '<div style="padding:10px;color:#64748b;font-size:13px;">No matching pets or products found.</div>';
        return;
      }
      searchResults.innerHTML = matches.map(item => `
        <a class="search-result-item" href="details.html?id=${encodeURIComponent(item.id)}&from=${encodeURIComponent(item.category + '.html')}">
          <img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.name)}" loading="lazy"/>
          <div>
            <strong>${escapeHtml(item.name)}</strong>
            <span>${escapeHtml(item.categoryLabel || item.category)}</span>
          </div>
        </a>
      `).join('');
    });

    document.addEventListener('click', (e) => {
      if (!contactPop.contains(e.target) && !contactBtn.contains(e.target)) setContact(false);
      if (!mobileMenu.contains(e.target) && !menuBtn.contains(e.target)) {
        mobileMenu.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });

    // Hydrate custom categories into header & mobile nav
    loadCategories().then(cats => {
      const desktopNav = mount.querySelector('.nav-links');
      const mobileNav = document.getElementById('hdr-mobile-menu');
      if (!desktopNav || !mobileNav) return;
      const allPages = [
        { id: 'home', href: 'index.html', label: 'Home' },
        ...cats.map(c => ({ id: c.slug, href: c.href || `category.html?cat=${encodeURIComponent(c.slug)}`, label: c.shortName || c.name }))
      ];
      desktopNav.innerHTML = allPages.slice(0, 7).map(p => `<a href="${escapeHtml(p.href)}"${activePage === p.id ? ' aria-current="page"' : ''}>${escapeHtml(p.label)}</a>`).join('');
      mobileNav.innerHTML = allPages.map(p => `<a href="${escapeHtml(p.href)}"${activePage === p.id ? ' aria-current="page"' : ''}>${escapeHtml(p.label)}</a>`).join('') + '<a href="#contact" id="hdr-mobile-contact">Contact</a>';
      const rebind = document.getElementById('hdr-mobile-contact');
      if (rebind) {
        rebind.addEventListener('click', (e) => {
          e.preventDefault();
          mobileNav.classList.remove('open');
          menuBtn.setAttribute('aria-expanded', 'false');
          setContact(true);
        });
      }
      mobileNav.querySelectorAll('a:not(#hdr-mobile-contact)').forEach(a => a.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setContact(false);
        mobileMenu.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        searchPanel.classList.remove('open');
        searchBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Mount unified glass footer
  function mountFooter() {
    const mount = document.getElementById('site-footer');
    if (!mount) return;
    mount.className = 'site-footer';
    mount.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-card glass">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
              <span class="brand-mark" style="width:36px;height:36px;flex-basis:36px;border-radius:11px;">${ICONS.paw}</span>
              <strong style="font-size:15px;color:var(--navy);">${SHOP.name}</strong>
            </div>
            <p>${SHOP.address}</p>
            <p style="margin-top:6px;display:flex;align-items:center;gap:6px;font-weight:600;color:var(--navy);">${ICONS.clock} Open 24 Hours · ${SHOP.phoneDisplay}</p>
            <div class="social-row">
              <a class="social-btn social-ig" href="${SHOP.igHref}" target="_blank" rel="noopener noreferrer">${ICONS.instagram} Instagram</a>
              <a class="social-btn social-wa" href="${SHOP.waHref}" target="_blank" rel="noopener noreferrer">${ICONS.whatsapp} WhatsApp</a>
              <a class="social-btn social-map" href="${SHOP.mapsHref}" target="_blank" rel="noopener noreferrer">${ICONS.mapPin} Maps</a>
            </div>
          </div>

          <div class="footer-card glass">
            <h3>Explore Catalog</h3>
            <div class="footer-links-list">
              <a href="dogs.html">Dogs &amp; Puppies</a>
              <a href="cats.html">Cats &amp; Kittens</a>
              <a href="food.html">Pet Food &amp; Treats</a>
              <a href="accessories.html">Toys &amp; Accessories</a>
            </div>
          </div>

          <div class="footer-card glass">
            <h3>Customer Support</h3>
            <div class="footer-links-list">
              <a href="${SHOP.phoneHref}">Call ${SHOP.phoneDisplay}</a>
              <a href="${SHOP.waHref}" target="_blank" rel="noopener noreferrer">WhatsApp Inquiry</a>
              <a href="${SHOP.mapsHref}" target="_blank" rel="noopener noreferrer">Store Directions</a>
              <a href="index.html#reviews">Customer Reviews</a>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <span>&copy; ${new Date().getFullYear()} ${SHOP.name}, Lucknow. All rights reserved.</span>
          <a href="admin-login.html" class="footer-admin-link">${ICONS.lock} Admin Portal</a>
        </div>
      </div>
    `;
  }

  global.BalajiUI = {
    SHOP, ICONS, getFavs, toggleFav, toast, loadCatalog, loadCategories, renderStars, escapeHtml, mountHeader, mountFooter
  };
})(window);
