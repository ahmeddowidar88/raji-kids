/* RAJI — site scripts */
(function () {
  'use strict';

  var P = window.RAJI_PRODUCTS || [];
  var CART_KEY = 'raji_cart_v1';
  var WISH_KEY = 'raji_wish_v1';
  var WA_NUMBER = '201275728712';

  /* ---------- helpers ---------- */
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || '[]');
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return []; }
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]; }); }
  function byId(id) { return P.filter(function (p) { return p.id === Number(id); })[0]; }
  function toast(msg) {
    var t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }

  /* ---------- cart ---------- */
  function cartGet() { return store(CART_KEY); }
  function cartSave(items) {
    store(CART_KEY, items);
    cartBadge();
  }
  function cartAdd(id, size, qty) {
    var items = cartGet();
    var key = id + '|' + (size || '');
    var found = items.filter(function (i) { return i.key === key; })[0];
    if (found) { found.qty += (qty || 1); }
    else { items.push({ key: key, id: id, size: size || '', qty: qty || 1 }); }
    cartSave(items);
    toast('تمت الإضافة إلى قائمة الطلب');
  }
  function cartBadge() {
    var n = cartGet().reduce(function (a, i) { return a + i.qty; }, 0);
    $$('.cart-count').forEach(function (el) {
      el.textContent = n;
      el.style.display = n ? '' : 'none';
    });
  }

  /* ---------- wishlist ---------- */
  function wishGet() { return store(WISH_KEY); }
  function wishToggle(id, btn) {
    var list = wishGet();
    var i = list.indexOf(id);
    if (i > -1) { list.splice(i, 1); btn && btn.classList.remove('is-on'); }
    else { list.push(id); btn && btn.classList.add('is-on'); toast('تمت الإضافة إلى المفضلة'); }
    store(WISH_KEY, list);
  }

  /* ---------- product card ---------- */
  function cardHTML(p, opts) {
    opts = opts || {};
    var wished = wishGet().indexOf(p.id) > -1;
    var badge = opts.badge ? '<span class="badge ' + opts.badge.cls + '">' + esc(opts.badge.text) + '</span>' : '';
    var hasSizes = p.sizes && p.title.indexOf(p.sizes) < 0;
    var sizes = hasSizes ? '<span class="pcard__sizes">' + esc(p.sizes) + '</span>' : '';
    var meta = (p.cat && p.cat !== p.title) ? '<span>' + esc(p.cat) + '</span>' : '';
    if (!meta && !sizes) meta = '<span>موديل راجي</span>';
    return '' +
      '<article class="pcard">' +
        '<a class="pcard__media" href="product.html?id=' + p.id + '">' +
          '<img src="' + p.img + '" alt="' + esc(p.title) + '" loading="lazy">' +
          '<span class="pcard__badges">' + badge + '</span>' +
        '</a>' +
        '<button class="pcard__wish' + (wished ? ' is-on' : '') + '" data-wish="' + p.id + '" aria-label="أضف إلى المفضلة">' +
          '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.35-7-9a4 4 0 0 1 7-2.65A4 4 0 0 1 19 11c0 4.65-7 9-7 9z"/></svg>' +
        '</button>' +
        '<button class="pcard__quick" data-add="' + p.id + '">أضف إلى الطلب</button>' +
        '<div class="pcard__info">' +
          '<a class="pcard__name" href="product.html?id=' + p.id + '">' + esc(p.title) + '</a>' +
          '<div class="pcard__meta">' + meta + sizes + '</div>' +
        '</div>' +
      '</article>';
  }

  function renderGrid(el, list, opts) {
    if (!el) return;
    el.innerHTML = list.map(function (p) { return cardHTML(p, opts); }).join('');
  }

  /* ---------- global delegated clicks ---------- */
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) {
      e.preventDefault();
      var p = byId(add.getAttribute('data-add'));
      if (p) cartAdd(p.id, p.sizes, 1);
      return;
    }
    var wish = e.target.closest('[data-wish]');
    if (wish) {
      e.preventDefault();
      wishToggle(Number(wish.getAttribute('data-wish')), wish);
      return;
    }
  });

  /* ---------- header ---------- */
  var header = $('.site-header');
  if (header) {
    window.addEventListener('scroll', function () {
      header.classList.toggle('is-stuck', window.scrollY > 8);
    }, { passive: true });
  }
  var drawer = $('.mobile-drawer');
  var overlay = $('.overlay');
  function closeDrawer() {
    drawer && drawer.classList.remove('is-open');
    overlay && overlay.classList.remove('is-on');
    document.body.style.overflow = '';
  }
  $$('[data-drawer-open]').forEach(function (b) {
    b.addEventListener('click', function () {
      drawer && drawer.classList.add('is-open');
      overlay && overlay.classList.add('is-on');
      document.body.style.overflow = 'hidden';
    });
  });
  $$('[data-drawer-close]').forEach(function (b) { b.addEventListener('click', closeDrawer); });
  overlay && overlay.addEventListener('click', function () { closeDrawer(); closeSearch(); });

  var searchPanel = $('.search-panel');
  function closeSearch() { searchPanel && searchPanel.classList.remove('is-open'); }
  $$('[data-search-open]').forEach(function (b) {
    b.addEventListener('click', function () {
      searchPanel && searchPanel.classList.add('is-open');
      overlay && overlay.classList.add('is-on');
      var inp = searchPanel && $('input', searchPanel);
      inp && setTimeout(function () { inp.focus(); }, 220);
    });
  });
  $$('[data-search-close]').forEach(function (b) {
    b.addEventListener('click', function () { closeSearch(); overlay && overlay.classList.remove('is-on'); });
  });
  var searchForm = $('.search-panel form');
  if (searchForm) {
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = $('input', searchForm).value.trim();
      location.href = 'collection.html' + (q ? '?q=' + encodeURIComponent(q) : '');
    });
  }

  /* ---------- hero slider ---------- */
  var hero = $('.hero');
  if (hero) {
    var slides = $$('.hero__slide', hero);
    var dotsWrap = $('.hero__dots', hero);
    var idx = 0, timer = null;
    if (dotsWrap) {
      dotsWrap.innerHTML = slides.map(function (_, i) {
        return '<button type="button" data-slide="' + i + '" aria-label="شريحة ' + (i + 1) + '"></button>';
      }).join('');
    }
    function go(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('is-active', i === idx); });
      $$('button', dotsWrap).forEach(function (d, i) { d.classList.toggle('is-active', i === idx); });
    }
    function play() {
      clearInterval(timer);
      timer = setInterval(function () { go(idx + 1); }, 6500);
    }
    go(0); play();
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ hero.classList.add('is-live'); }); });
    dotsWrap && dotsWrap.addEventListener('click', function (e) {
      var b = e.target.closest('[data-slide]');
      if (!b) return;
      go(Number(b.getAttribute('data-slide'))); play();
    });
    var prev = $('.hero__arrow--prev', hero), next = $('.hero__arrow--next', hero);
    prev && prev.addEventListener('click', function () { go(idx - 1); play(); });
    next && next.addEventListener('click', function () { go(idx + 1); play(); });
  }

  /* ---------- rails ---------- */
  $$('[data-rail]').forEach(function (wrap) {
    var rail = $('.rail, .team__rail', wrap);
    if (!rail) return;
    var step = function () {
      var first = rail.firstElementChild;
      return first ? first.getBoundingClientRect().width + 20 : 320;
    };
    var p = $('[data-rail-prev]', wrap), n = $('[data-rail-next]', wrap);
    p && p.addEventListener('click', function () { rail.scrollBy({ left: step(), behavior: 'smooth' }); });
    n && n.addEventListener('click', function () { rail.scrollBy({ left: -step(), behavior: 'smooth' }); });
  });

  /* ---------- discover tabs ---------- */
  var discoverGrid = $('[data-discover-grid]');
  if (discoverGrid) {
    var tabs = $$('[data-tab]');
    function paint(cat) {
      var list = cat === 'all' ? P : P.filter(function (p) { return p.cat === cat; });
      renderGrid(discoverGrid, list.slice(0, 8), {});
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x) { x.classList.remove('is-active'); });
        t.classList.add('is-active');
        paint(t.getAttribute('data-tab'));
      });
    });
    var first = tabs.filter(function (t) { return t.classList.contains('is-active'); })[0] || tabs[0];
    paint(first ? first.getAttribute('data-tab') : 'all');
  }

  /* ---------- collection page ---------- */
  var collGrid = $('[data-collection-grid]');
  if (collGrid) {
    var params = new URLSearchParams(location.search);
    var state = {
      cat: params.get('cat') || 'all',
      size: 'all',
      sort: 'default',
      q: (params.get('q') || '').trim(),
      shown: 12,
      per: 3
    };
    var countEl = $('[data-result-count]');
    var catSel = $('[data-filter-cat]');
    var sizeSel = $('[data-filter-size]');
    var sortSel = $('[data-filter-sort]');
    var moreBtn = $('[data-load-more]');

    if (catSel) {
      var cats = [];
      P.forEach(function (p) { if (cats.indexOf(p.cat) < 0) cats.push(p.cat); });
      catSel.innerHTML = '<option value="all">كل الفئات</option>' + cats.map(function (c) {
        return '<option value="' + esc(c) + '">' + esc(c) + '</option>';
      }).join('');
      catSel.value = state.cat;
    }
    if (sizeSel) {
      sizeSel.innerHTML = '<option value="all">كل المقاسات</option>' +
        ['2-3-4-5', '4-6-8-10-12', '6-8-10-12', '12/14/16/18', 'S-M-L-XL'].map(function (s) {
          return '<option value="' + s + '">' + s + '</option>';
        }).join('');
    }

    function filtered() {
      var list = P.slice();
      if (state.cat !== 'all') list = list.filter(function (p) { return p.cat === state.cat; });
      if (state.size !== 'all') list = list.filter(function (p) { return (p.sizes || '').indexOf(state.size) > -1 || (p.title || '').indexOf(state.size) > -1; });
      if (state.q) {
        var q = state.q.toLowerCase();
        list = list.filter(function (p) { return (p.title + ' ' + p.cat).toLowerCase().indexOf(q) > -1; });
      }
      if (state.sort === 'new') list = list.slice().reverse();
      if (state.sort === 'cat') list.sort(function (a, b) { return a.cat.localeCompare(b.cat, 'ar'); });
      return list;
    }
    function paintColl() {
      var list = filtered();
      var page = list.slice(0, state.shown);
      renderGrid(collGrid, page, {});
      collGrid.classList.toggle('is-4', state.per === 4);
      if (countEl) countEl.textContent = 'عرض ' + Math.min(state.shown, list.length) + ' من ' + list.length + ' موديل';
      if (moreBtn) moreBtn.parentElement.style.display = list.length > state.shown ? '' : 'none';
    }
    catSel && catSel.addEventListener('change', function () { state.cat = catSel.value; state.shown = 12; paintColl(); });
    sizeSel && sizeSel.addEventListener('change', function () { state.size = sizeSel.value; state.shown = 12; paintColl(); });
    sortSel && sortSel.addEventListener('change', function () { state.sort = sortSel.value; paintColl(); });
    moreBtn && moreBtn.addEventListener('click', function () { state.shown += 12; paintColl(); });
    $$('[data-view]').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-view]').forEach(function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
        state.per = Number(b.getAttribute('data-view'));
        paintColl();
      });
    });
    paintColl();
  }

  /* ---------- product page ---------- */
  var pdp = $('[data-product]');
  if (pdp) {
    var pid = Number(new URLSearchParams(location.search).get('id')) || P[0].id;
    var prod = byId(pid) || P[0];
    var galleryPool = P.filter(function (p) { return p.cat === prod.cat; });
    var gallery = [prod.img];
    galleryPool.forEach(function (p) { if (p.img !== prod.img && gallery.length < 3) gallery.push(p.img); });

    $('[data-p-name]').textContent = prod.title;
    $('[data-p-cat]').textContent = prod.cat;
    $('[data-p-desc]').textContent = 'موديل من تشكيلة راجي — ' + prod.cat + '. ' +
      (prod.sizes ? 'المقاسات: ' + prod.sizes + '. ' : '') +
      'للحجز والاستفسار عن الألوان والمقاسات المتاحة، اتصل بمصنع راجي مباشرة أو أضف الموديل إلى قائمة الطلب.';
    $('[data-p-main]').src = gallery[0];
    $('[data-p-main]').alt = prod.title;
    var thumbs = $('[data-p-thumbs]');
    if (thumbs) {
      thumbs.innerHTML = gallery.map(function (src, i) {
        return '<button type="button" class="' + (i === 0 ? 'is-active' : '') + '" data-thumb="' + src + '"><img src="' + src + '" alt=""></button>';
      }).join('');
      thumbs.addEventListener('click', function (e) {
        var b = e.target.closest('[data-thumb]');
        if (!b) return;
        $$('button', thumbs).forEach(function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
        $('[data-p-main]').src = b.getAttribute('data-thumb');
      });
    }

    /* sizes */
    var sizeWrap = $('[data-p-sizes]');
    var chosen = '';
    if (sizeWrap) {
      var sizeList = (prod.sizes || '').split('-').filter(Boolean);
      if (!sizeList.length) sizeList = ['2', '3', '4', '5', '6', '8', '10', '12'];
      sizeWrap.innerHTML = sizeList.map(function (s, i) {
        return '<button type="button" class="chip' + (i === 0 ? ' is-active' : '') + '" data-size="' + esc(s) + '">' + esc(s) + '</button>';
      }).join('');
      chosen = sizeList[0];
      var lbl = $('[data-p-size-label]');
      if (lbl) lbl.textContent = chosen;
      sizeWrap.addEventListener('click', function (e) {
        var b = e.target.closest('[data-size]');
        if (!b) return;
        $$('.chip', sizeWrap).forEach(function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
        chosen = b.getAttribute('data-size');
        if (lbl) lbl.textContent = chosen;
      });
    }

    /* qty */
    var qtyInput = $('[data-qty-input]');
    $$('[data-qty]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = Number(qtyInput.value) || 1;
        v += b.getAttribute('data-qty') === 'up' ? 1 : -1;
        qtyInput.value = Math.max(1, v);
      });
    });

    var addBtn = $('[data-p-add]');
    addBtn && addBtn.addEventListener('click', function () {
      cartAdd(prod.id, chosen, Number(qtyInput.value) || 1);
    });

    var waBtn = $('[data-p-wa]');
    waBtn && waBtn.addEventListener('click', function () {
      var msg = 'مرحبًا راجي، أريد الاستفسار عن الموديل: ' + prod.title +
        (chosen ? ' — مقاس ' + chosen : '') + ' (كود ' + prod.id + ')';
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg), '_blank');
    });

    var wishBtn = $('[data-p-wish]');
    if (wishBtn) {
      if (wishGet().indexOf(prod.id) > -1) wishBtn.classList.add('is-on');
      wishBtn.addEventListener('click', function () { wishToggle(prod.id, wishBtn); });
    }

    /* related + look */
    var rel = P.filter(function (p) { return p.id !== prod.id; });
    renderGrid($('[data-related]'), rel.slice(0, 4), {});
    var look = $('[data-look]');
    if (look) {
      look.innerHTML = rel.slice(4, 7).map(function (p) {
        return '<div class="look__item">' +
          '<img src="' + p.img + '" alt="">' +
          '<div><h4>' + esc(p.title) + '</h4><p>' + esc(p.cat) + (p.sizes ? ' — ' + esc(p.sizes) : '') + '</p></div>' +
          '<button class="btn btn--outline btn--sm" data-add="' + p.id + '">أضف</button>' +
          '</div>';
      }).join('');
    }
  }

  /* ---------- cart page ---------- */
  var cartWrap = $('[data-cart-lines]');
  if (cartWrap) {
    function paintCart() {
      var items = cartGet();
      var empty = $('[data-cart-empty]');
      var layout = $('[data-cart-layout]');
      if (!items.length) {
        empty && (empty.style.display = '');
        layout && (layout.style.display = 'none');
        cartWrap.innerHTML = '';
        return;
      }
      empty && (empty.style.display = 'none');
      layout && (layout.style.display = '');
      cartWrap.innerHTML = items.map(function (i) {
        var p = byId(i.id);
        if (!p) return '';
        return '<div class="cart-line">' +
          '<img src="' + p.img + '" alt="">' +
          '<div><h3>' + esc(p.title) + '</h3><p>' + esc(p.cat) + (i.size ? ' — مقاس ' + esc(i.size) : '') + '</p></div>' +
          '<div class="cart-line__side">' +
            '<div class="qty"><button type="button" data-cart-qty="down" data-key="' + i.key + '">−</button>' +
            '<input value="' + i.qty + '" readonly><button type="button" data-cart-qty="up" data-key="' + i.key + '">+</button></div>' +
            '<button class="remove-line" data-cart-remove="' + i.key + '">حذف</button>' +
          '</div></div>';
      }).join('');
      var count = items.reduce(function (a, i) { return a + i.qty; }, 0);
      var c = $('[data-summary-count]');
      if (c) c.textContent = count;
    }
    cartWrap.parentElement.addEventListener('click', function (e) {
      var q = e.target.closest('[data-cart-qty]');
      if (q) {
        var items = cartGet();
        var key = q.getAttribute('data-key');
        items.forEach(function (i) {
          if (i.key === key) i.qty = Math.max(1, i.qty + (q.getAttribute('data-cart-qty') === 'up' ? 1 : -1));
        });
        cartSave(items); paintCart();
        return;
      }
      var r = e.target.closest('[data-cart-remove]');
      if (r) {
        var key2 = r.getAttribute('data-cart-remove');
        cartSave(cartGet().filter(function (i) { return i.key !== key2; }));
        paintCart();
      }
    });
    var waOrder = $('[data-cart-wa]');
    waOrder && waOrder.addEventListener('click', function () {
      var lines = cartGet().map(function (i) {
        var p = byId(i.id);
        return p ? '• ' + p.title + (i.size ? ' — مقاس ' + i.size : '') + ' × ' + i.qty : '';
      }).filter(Boolean);
      var msg = 'مرحبًا راجي، أريد حجز الأوردر التالي:\n' + lines.join('\n');
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg), '_blank');
    });
    paintCart();
    renderGrid($('[data-best-sellers]'), P.slice(0, 4), {});
  }

  /* ---------- newsletter / contact forms ---------- */
  $$('[data-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var note = $('[data-form-note]', f.parentElement) || $('[data-form-note]', f);
      if (note) note.textContent = f.getAttribute('data-form') === 'newsletter'
        ? 'تم تسجيل بريدك، شكرًا لاهتمامك براجي.'
        : 'تم إرسال رسالتك، وسنتواصل معك.';
      f.reset();
    });
  });

  /* ---------- to top ---------- */
  var toTop = $('.to-top');
  if (toTop) {
    window.addEventListener('scroll', function () {
      toTop.classList.toggle('is-on', window.scrollY > 500);
    }, { passive: true });
    toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  cartBadge();
})();
