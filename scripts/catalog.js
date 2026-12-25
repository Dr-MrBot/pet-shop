// Shared dynamic catalog renderer for dogs.html, cats.html, food.html, accessories.html
(function () {
  const UI = window.BalajiUI;
  const cfg = window.CATALOG_PAGE_CONFIG;
  if (!UI || !cfg) return;

  UI.mountHeader(cfg.category);
  UI.mountFooter();

  const grid = document.getElementById('productsGrid');
  const searchInput = document.getElementById('productSearch');
  const resultCount = document.getElementById('resultCount');
  const tiles = Array.from(document.querySelectorAll('.quick-tile'));
  const chips = Array.from(document.querySelectorAll('.chip'));

  // Inquiry Modal
  const overlay = document.getElementById('inquiryOverlay');
  const inqClose = document.getElementById('inquiryClose');
  const inqItemLabel = document.getElementById('inquiryItem');
  const inqName = document.getElementById('inquiryCustomer');
  const inqMsg = document.getElementById('inquiryMessage');
  const inqWa = document.getElementById('inquiryWhatsapp');

  let allItems = [];
  let activeFilter = '';
  let onlyFavs = false;

  const norm = v => (v || '').toLowerCase().replace(/\s+/g, ' ').trim();

  function updateWaLink() {
    const name = (inqName.value || '').trim();
    const msg = (inqMsg.value || '').trim();
    const text = (name ? `Name: ${name}\n` : '') + msg;
    inqWa.href = `https://wa.me/${UI.SHOP.waNumber}?text=${encodeURIComponent(text)}`;
  }

  function openInquiry(itemName) {
    inqItemLabel.textContent = itemName;
    inqMsg.value = `Hi Balaji Pet Shop & Dog Kennel, I would like to inquire about ${itemName}. Please share availability and details.`;
    updateWaLink();
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    inqName.focus();
  }

  function closeInquiry() {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  inqClose.addEventListener('click', closeInquiry);
  inqName.addEventListener('input', updateWaLink);
  inqMsg.addEventListener('input', updateWaLink);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeInquiry(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeInquiry(); });

  function renderCards() {
    const q = norm(searchInput && searchInput.value);
    const favs = UI.getFavs();

    const filtered = allItems.filter(item => {
      const hay = norm([item.name, item.searchTerms, (item.groups || []).join(' '), item.desc].join(' '));
      const matchFilter = !activeFilter || (item.groups || []).map(norm).includes(activeFilter) || hay.includes(activeFilter);
      const matchSearch = !q || hay.includes(q);
      const matchFav = !onlyFavs || favs.has(item.id);
      return matchFilter && matchSearch && matchFav;
    });

    if (resultCount) {
      resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'listing' : 'listings'}`;
    }

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="empty-state glass">
          ${UI.ICONS.search}
          <h3>No matching items found</h3>
          <p>Try another keyword or reset your active filter.</p>
          <button type="button" class="btn btn-glass btn-sm" id="resetFiltersBtn" style="margin-top:8px;">Show All</button>
        </div>
      `;
      const resetBtn = document.getElementById('resetFiltersBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          if (searchInput) searchInput.value = '';
          onlyFavs = false;
          selectFilter('');
        });
      }
      return;
    }

    grid.innerHTML = filtered.map(item => {
      const liked = favs.has(item.id);
      const detailsHref = `details.html?id=${encodeURIComponent(item.id)}&from=${encodeURIComponent(cfg.page)}`;
      const groups = (item.groups || []).slice(0, 2);
      return `
        <article class="product-card">
          <div class="product-media">
            <a href="${detailsHref}" aria-label="View details for ${UI.escapeHtml(item.name)}" style="display:block;width:100%;height:100%;">
              <img src="${UI.escapeHtml(item.img)}" alt="${UI.escapeHtml(item.name)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='images/hero-pets.jpg'"/>
            </a>
            <button type="button" class="fav-btn" data-id="${UI.escapeHtml(item.id)}" aria-pressed="${liked}" aria-label="${liked ? 'Remove from favourites' : 'Add to favourites'}">
              ${UI.ICONS.heart}
            </button>
          </div>
          <div class="product-body">
            ${groups.length ? `<div class="tag-badges">${groups.map(g => `<span class="tag-badge">${UI.escapeHtml(g)}</span>`).join('')}</div>` : ''}
            <h2 class="product-title"><a href="${detailsHref}">${UI.escapeHtml(item.name)}</a></h2>
            <div class="product-actions">
              <button type="button" class="btn btn-primary btn-sm inq-trigger" data-name="${UI.escapeHtml(item.name)}">
                ${UI.ICONS.message} Inquire
              </button>
              <a href="${detailsHref}" class="btn btn-glass btn-sm" aria-label="View details">Details</a>
            </div>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('.fav-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const added = UI.toggleFav(btn.dataset.id);
        btn.setAttribute('aria-pressed', String(added));
        btn.setAttribute('aria-label', added ? 'Remove from favourites' : 'Add to favourites');
        UI.toast(added ? 'Saved to favourites' : 'Removed from favourites');
        if (onlyFavs) renderCards();
      });
    });

    grid.querySelectorAll('.inq-trigger').forEach(btn => {
      btn.addEventListener('click', () => openInquiry(btn.dataset.name));
    });
  }

  function selectFilter(val) {
    const target = norm(val);
    if (target === '__favs__') {
      onlyFavs = !onlyFavs;
      activeFilter = '';
    } else {
      onlyFavs = false;
      activeFilter = target;
    }
    chips.forEach(c => {
      const f = norm(c.dataset.filter);
      c.classList.toggle('active', f === '__favs__' ? onlyFavs : (!onlyFavs && f === activeFilter));
    });
    tiles.forEach(t => {
      t.classList.toggle('active', !!activeFilter && norm(t.dataset.filter) === activeFilter);
    });
    renderCards();
  }

  chips.forEach(c => c.addEventListener('click', () => selectFilter(c.dataset.filter || '')));
  tiles.forEach(t => t.addEventListener('click', () => {
    const val = norm(t.dataset.filter || '');
    selectFilter(activeFilter === val ? '' : val);
  }));
  if (searchInput) searchInput.addEventListener('input', renderCards);

  (async function init() {
    const catalog = await UI.loadCatalog();
    allItems = catalog.filter(item => norm(item.category) === norm(cfg.category));
    renderCards();
  })();
})();
