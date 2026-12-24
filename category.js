(function () {
  const WA_NUMBER = '917755840778';
  const FAV_KEY = 'balaji_favourites_v1';
  const DRAFT_KEY = 'balaji_admin_draft_products_v1';
  const PAGE_CATEGORY = {
    'dogs.html': 'dogs',
    'cats.html': 'cats',
    'food.html': 'food',
    'accessories.html': 'accessories'
  };

  function getCurrentPage() {
    const seg = (window.location.pathname || '').split('/').pop() || 'index.html';
    return seg.toLowerCase();
  }

  function loadFavs() {
    try {
      const parsed = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function saveFavs(set) {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(Array.from(set)));
    } catch {
      // Ignore storage errors
    }
  }

  function safeImgSrc(src) {
    if (typeof src !== 'string') return '';
    const trimmed = src.trim();
    if (/^(images\/[a-zA-Z0-9._\-\/]+|https:\/\/[^\s]+|data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+)$/.test(trimmed)) {
      return trimmed;
    }
    return '';
  }

  function getItemId(card) {
    const link = card.querySelector('a[href*="id="]');
    if (!link) return card.querySelector('.name')?.textContent.trim() || '';
    try {
      const u = new URL(link.getAttribute('href'), window.location.href);
      return u.searchParams.get('id') || '';
    } catch {
      const m = link.getAttribute('href').match(/[?&]id=([^&]+)/);
      return m ? decodeURIComponent(m[1]) : '';
    }
  }

  function normalize(v) {
    return (v || '').toLowerCase().replace(/\s+/g, ' ').trim();
  }

  const productsContainer = document.getElementById('products');
  const search = document.getElementById('productSearch');
  const chips = Array.from(document.querySelectorAll('.filter'));
  const categoryTiles = Array.from(document.querySelectorAll('.category'));
  const emptyState = document.getElementById('emptyState');
  let activeFilter = '';
  let favs = loadFavs();

  // Inquiry Modal references
  const overlay = document.getElementById('inquiryOverlay');
  const inqClose = document.getElementById('inquiryClose');
  const inqItem = document.getElementById('inquiryItem');
  const inqName = document.getElementById('inquiryCustomer');
  const inqMsg = document.getElementById('inquiryMessage');
  const inqWa = document.getElementById('inquiryWhatsapp');
  let lastTrigger = null;

  function updateWhatsAppLink() {
    if (!inqWa) return;
    const customer = (inqName && inqName.value ? inqName.value : '').trim();
    const msg = (inqMsg && inqMsg.value ? inqMsg.value : '').trim()
      || ('Hi Balaji Pet Shop & Dog Kennel, I would like to inquire about ' + (inqItem ? inqItem.textContent : 'your pets/products') + '.');
    const fullText = (customer ? 'Name: ' + customer + '\n' : '') + msg;
    inqWa.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(fullText);
  }

  function openInquiry(name, trigger) {
    if (!overlay) return;
    lastTrigger = trigger || null;
    inqItem.textContent = name;
    inqMsg.value = 'Hi Balaji Pet Shop & Dog Kennel, I would like to inquire about ' + name + '. Please share details and availability.';
    updateWhatsAppLink();
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (inqClose) inqClose.focus();
  }

  function closeInquiry() {
    if (!overlay || !overlay.classList.contains('open')) return;
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  }

  function getCards() {
    return Array.from(document.querySelectorAll('.product'));
  }

  function applyFilters() {
    const q = normalize(search && search.value);
    let visibleCount = 0;
    getCards().forEach((card) => {
      const text = normalize((card.dataset.search || '') + ' ' + card.textContent);
      const group = normalize(card.dataset.group);
      const filterMatch = !activeFilter || group.includes(activeFilter) || text.includes(activeFilter);
      const show = filterMatch && (!q || text.includes(q));
      card.hidden = !show;
      if (show) visibleCount++;
    });
    if (emptyState) emptyState.hidden = visibleCount > 0;
  }

  function selectFilter(value) {
    activeFilter = normalize(value);
    chips.forEach((chip) => {
      const isMatch = normalize(chip.dataset.filter) === activeFilter;
      chip.classList.toggle('active', isMatch);
      chip.setAttribute('aria-pressed', String(isMatch));
    });
    categoryTiles.forEach((tile) => {
      const isMatch = Boolean(activeFilter) && normalize(tile.dataset.filter) === activeFilter;
      tile.classList.toggle('active', isMatch);
      tile.setAttribute('aria-pressed', String(isMatch));
    });
    if (!activeFilter) {
      chips.forEach((chip) => {
        if (!normalize(chip.dataset.filter)) {
          chip.classList.add('active');
          chip.setAttribute('aria-pressed', 'true');
        }
      });
    }
    applyFilters();
  }

  function bindCardInteractions(card) {
    const heart = card.querySelector('.heart');
    if (heart && !heart.dataset.bound) {
      heart.dataset.bound = '1';
      const id = getItemId(card);
      const applyHeart = (liked) => {
        heart.setAttribute('aria-pressed', String(liked));
        heart.setAttribute('aria-label', liked ? 'Remove from favourites' : 'Add to favourites');
        heart.textContent = liked ? '♥' : '♡';
      };
      applyHeart(Boolean(id) && favs.has(id));
      heart.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const liked = heart.getAttribute('aria-pressed') !== 'true';
        applyHeart(liked);
        if (id) {
          if (liked) favs.add(id);
          else favs.delete(id);
          saveFavs(favs);
        }
      });
    }

    const inqBtn = card.querySelector('.inquiry-btn');
    if (inqBtn && !inqBtn.dataset.bound) {
      inqBtn.dataset.bound = '1';
      inqBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const name = card.querySelector('.name')?.textContent.trim() || 'Pet Inquiry';
        openInquiry(name, inqBtn);
      });
    }
  }

  function buildCard(product, pageName) {
    const article = document.createElement('article');
    article.className = 'product';
    article.dataset.group = product.group || '';
    article.dataset.search = (product.search || product.name || '').toLowerCase();

    const href = 'details.html?id=' + encodeURIComponent(product.id) + '&from=' + encodeURIComponent(pageName);

    const imgLink = document.createElement('a');
    imgLink.className = 'product-link';
    imgLink.href = href;
    imgLink.setAttribute('aria-label', 'View details for ' + product.name);
    const img = document.createElement('img');
    img.className = 'product-photo';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = product.name;
    img.src = safeImgSrc(product.img) || 'images/hero_pets.jpg';
    imgLink.append(img);

    const heart = document.createElement('button');
    heart.type = 'button';
    heart.className = 'heart';
    heart.setAttribute('aria-pressed', 'false');
    heart.setAttribute('aria-label', 'Add to favourites');
    heart.textContent = '♡';

    const details = document.createElement('div');
    details.className = 'details';
    const titleLink = document.createElement('a');
    titleLink.className = 'product-link';
    titleLink.href = href;
    const nameDiv = document.createElement('div');
    nameDiv.className = 'name';
    nameDiv.textContent = product.name;
    titleLink.append(nameDiv);

    const bottom = document.createElement('div');
    bottom.className = 'bottom';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'inquiry-btn';
    btn.textContent = 'Inquiry';
    bottom.append(btn);

    details.append(titleLink, bottom);
    article.append(imgLink, heart, details);
    bindCardInteractions(article);
    return article;
  }

  function renderProductsList(list, pageName) {
    if (!productsContainer || !Array.isArray(list)) return;
    getCards().forEach((el) => el.remove());
    const fragment = document.createDocumentFragment();
    list.forEach((product) => {
      fragment.append(buildCard(product, pageName));
    });
    if (emptyState && emptyState.parentNode === productsContainer) {
      productsContainer.insertBefore(fragment, emptyState);
    } else {
      productsContainer.append(fragment);
    }
    applyFilters();
  }

  async function syncCatalog() {
    const pageName = getCurrentPage();
    const categorySlug = PAGE_CATEGORY[pageName];
    if (!categorySlug || !productsContainer) return;

    // 1. Apply local admin draft preview first (if saved by owner in this browser)
    try {
      const rawDraft = localStorage.getItem(DRAFT_KEY);
      if (rawDraft) {
        const draft = JSON.parse(rawDraft);
        if (draft && Array.isArray(draft.products)) {
          renderProductsList(draft.products.filter((p) => p.category === categorySlug), pageName);
          return;
        }
      }
    } catch {
      // Ignore malformed draft
    }

    // 2. Otherwise load live catalog from data/products.json (fallback to static HTML if offline/file://)
    if (window.location.protocol === 'file:') return;
    try {
      const res = await fetch('data/products.json?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return;
      const payload = await res.json();
      if (payload && Array.isArray(payload.products)) {
        renderProductsList(payload.products.filter((p) => p.category === categorySlug), pageName);
      }
    } catch {
      // Keep static fallback HTML cards intact
    }
  }

  // Initial static card binding
  getCards().forEach(bindCardInteractions);

  chips.forEach((chip) => chip.addEventListener('click', () => selectFilter(chip.dataset.filter || '')));
  categoryTiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      const val = normalize(tile.dataset.filter || '');
      selectFilter(activeFilter === val ? '' : val);
    });
  });
  if (search) search.addEventListener('input', applyFilters);

  // Mobile Menu
  const menuToggle = document.getElementById('menuToggle');
  const menuPanel = document.getElementById('menuPanel');
  if (menuToggle && menuPanel) {
    const closeMenu = () => {
      menuPanel.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    };
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = menuPanel.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    menuPanel.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
    document.addEventListener('click', (e) => {
      if (!menuPanel.contains(e.target) && !menuToggle.contains(e.target)) closeMenu();
    });
  }

  if (inqName) inqName.addEventListener('input', updateWhatsAppLink);
  if (inqMsg) inqMsg.addEventListener('input', updateWhatsAppLink);
  if (inqClose) inqClose.addEventListener('click', closeInquiry);
  if (overlay) overlay.addEventListener('click', (e) => { if (e.target === overlay) closeInquiry(); });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeInquiry();
    if (menuPanel && menuPanel.classList.contains('open')) {
      menuPanel.classList.remove('open');
      if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    }
  });

  syncCatalog();
})();
