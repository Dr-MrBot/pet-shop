(function () {
  const WA_NUMBER = '917755840778';
  const FAV_KEY = 'balaji_favourites_v1';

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
      // Ignore storage errors (private browsing / file:// restrictions)
    }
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

  // Filtering & Search
  const products = Array.from(document.querySelectorAll('.product'));
  const search = document.getElementById('productSearch');
  const chips = Array.from(document.querySelectorAll('.filter'));
  const categoryTiles = Array.from(document.querySelectorAll('.category'));
  const emptyState = document.getElementById('emptyState');
  let activeFilter = '';

  function applyFilters() {
    const q = normalize(search && search.value);
    let visibleCount = 0;
    products.forEach((card) => {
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

  // Persisted Favourites
  const favs = loadFavs();
  document.querySelectorAll('.product').forEach((card) => {
    const btn = card.querySelector('.heart');
    if (!btn) return;
    const id = getItemId(card);
    const applyHeart = (liked) => {
      btn.setAttribute('aria-pressed', String(liked));
      btn.setAttribute('aria-label', liked ? 'Remove from favourites' : 'Add to favourites');
      btn.textContent = liked ? '♥' : '♡';
    };
    applyHeart(Boolean(id) && favs.has(id));
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const liked = btn.getAttribute('aria-pressed') !== 'true';
      applyHeart(liked);
      if (id) {
        if (liked) favs.add(id);
        else favs.delete(id);
        saveFavs(favs);
      }
    });
  });

  // Inquiry Modal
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

  document.querySelectorAll('.inquiry-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const card = btn.closest('.product');
      const name = card ? card.querySelector('.name').textContent.trim() : 'Pet Inquiry';
      openInquiry(name, btn);
    });
  });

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
})();
