/* ============================================================
   03 — Interactive Product Anatomy (fpan)
   Multi-instance safe. Scoped per [data-fpan-root].

   INTEGRATION CONTRACT: add-to-cart dispatches cancelable
   'fp:add-to-cart' (bubbles) with detail { productId, variantId,
   quantity, component }. Never simulates a transaction. See README.
   ============================================================ */
(function () {
  'use strict';

  var instanceCounter = 0;

  function namespaceIds(root, suffix) {
    var idMap = {};
    var withIds = [];
    if (root.id) withIds.push(root);
    var descendants = root.querySelectorAll('[id]');
    for (var i = 0; i < descendants.length; i++) withIds.push(descendants[i]);
    withIds.forEach(function (el) { idMap[el.id] = el.id + suffix; });
    withIds.forEach(function (el) { el.id = idMap[el.id] || el.id; });
    var refAttrs = ['aria-labelledby', 'aria-describedby', 'aria-controls', 'for'];
    var candidates = [root];
    var refs = root.querySelectorAll('[aria-labelledby],[aria-describedby],[aria-controls],[for]');
    for (var j = 0; j < refs.length; j++) candidates.push(refs[j]);
    candidates.forEach(function (el) {
      refAttrs.forEach(function (attr) {
        var v = el.getAttribute(attr);
        if (!v) return;
        var nv = v.split(/\s+/).map(function (token) { return idMap[token] || token; }).join(' ');
        if (nv !== v) el.setAttribute(attr, nv);
      });
    });
  }

  var HOOK_RESET_MS = 2600;

  function money(cents, currency) {
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'USD' }).format(cents / 100);
    } catch (e) {
      return '$' + (cents / 100).toFixed(2);
    }
  }

  function init(root) {
    if (root.dataset.fpanInitialized === 'true') return;
    instanceCounter += 1;
    namespaceIds(root, '-' + instanceCounter);

    var productNode = root.querySelector('[data-fpan-product]');
    var featuresNode = root.querySelector('[data-fpan-features]');
    if (!productNode || !featuresNode) return;

    var product, features;
    try {
      product = JSON.parse(productNode.textContent);
      features = JSON.parse(featuresNode.textContent);
    } catch (e) { return; }

    var hotspots = Array.prototype.slice.call(root.querySelectorAll('[data-fpan-hotspot]'));
    var listBtns = Array.prototype.slice.call(root.querySelectorAll('[data-fpan-listbtn]'));
    var panel = root.querySelector('[data-fpan-panel]');
    var panelIndex = root.querySelector('[data-fpan-panel-index]');
    var panelTitle = root.querySelector('[data-fpan-panel-title]');
    var panelBody = root.querySelector('[data-fpan-panel-body]');
    var prevBtn = root.querySelector('[data-fpan-prev]');
    var nextBtn = root.querySelector('[data-fpan-next]');
    var tagline = root.querySelector('[data-fpan-tagline]');
    var price = root.querySelector('[data-fpan-price]');
    var form = root.querySelector('[data-fpan-form]');
    var atc = root.querySelector('[data-fpan-atc]');
    var atcLabel = root.querySelector('[data-fpan-atc-label]');
    var hookNote = root.querySelector('[data-fpan-hook-note]');

    if (tagline) tagline.textContent = product.tagline || '';
    if (price) price.textContent = money(product.price, product.currency);

    // ordered feature keys by their index in the store
    var order = Object.keys(features).sort(function (a, b) {
      return features[a].index - features[b].index;
    });
    var total = order.length;

    var state = { active: null, hookTimer: null, switchTimer: null };

    /* ---------- position hotspots from data attributes ---------- */
    hotspots.forEach(function (h) {
      var x = parseFloat(h.dataset.x);
      var y = parseFloat(h.dataset.y);
      if (!isNaN(x)) h.style.setProperty('--x', x);
      if (!isNaN(y)) h.style.setProperty('--y', y);
    });

    /* ---------- activation ---------- */
    function activate(key, opts) {
      opts = opts || {};
      if (!features[key] || state.active === key) return;
      state.active = key;
      var f = features[key];
      var label = (f.index < 10 ? '0' + f.index : f.index) + ' / ' + (total < 10 ? '0' + total : total);

      function apply() {
        panelIndex.textContent = label;
        panelTitle.textContent = f.title;
        panelBody.textContent = f.body;
        panel.classList.remove('is-switching');
      }

      if (opts.instant) {
        apply();
      } else {
        panel.classList.add('is-switching');
        if (state.switchTimer) clearTimeout(state.switchTimer);
        state.switchTimer = setTimeout(apply, 190);
      }

      hotspots.forEach(function (h) {
        var on = h.dataset.fpanHotspot === key;
        h.classList.toggle('is-active', on);
        h.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      listBtns.forEach(function (b) {
        var on = b.dataset.fpanListbtn === key;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
    }

    function step(delta) {
      var i = order.indexOf(state.active);
      var next = order[(i + delta + total) % total];
      activate(next);
      // move focus to the hotspot for keyboard continuity when using panel nav
      return next;
    }

    hotspots.forEach(function (h) {
      var key = h.dataset.fpanHotspot;
      h.addEventListener('click', function () { activate(key); });
      h.addEventListener('mouseenter', function () {
        if (window.matchMedia('(hover: hover)').matches) activate(key);
      });
      h.addEventListener('focus', function () { activate(key); });
      h.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          focusHotspot(step(1));
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          focusHotspot(step(-1));
        }
      });
    });

    function focusHotspot(key) {
      var target = hotspots.filter(function (h) { return h.dataset.fpanHotspot === key; })[0];
      if (target) target.focus();
    }

    listBtns.forEach(function (b) {
      b.addEventListener('click', function () { activate(b.dataset.fpanListbtn); });
    });

    if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });

    /* ---------- add to cart hook ---------- */
    function clearHookState() {
      if (state.hookTimer) { clearTimeout(state.hookTimer); state.hookTimer = null; }
      atc.classList.remove('is-hook');
      atcLabel.textContent = 'Add to cart';
      hookNote.textContent = '';
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var event = new CustomEvent('fp:add-to-cart', {
          bubbles: true,
          cancelable: true,
          detail: { productId: product.id, variantId: product.id, quantity: 1, component: '03-interactive-product-anatomy' }
        });
        var notPrevented = root.dispatchEvent(event);
        if (!notPrevented) return;
        atc.classList.add('is-hook');
        atcLabel.textContent = 'Integration hook';
        hookNote.innerHTML = '<strong>Demo:</strong> no cart is connected. Listen for the cancelable <strong>fp:add-to-cart</strong> event — see README.';
        if (state.hookTimer) clearTimeout(state.hookTimer);
        state.hookTimer = setTimeout(clearHookState, HOOK_RESET_MS);
      });
    }

    // default activation — first feature, no animation at boot
    activate(order[0], { instant: true });

    root.dataset.fpanInitialized = 'true';
  }

  function boot() {
    var roots = document.querySelectorAll('[data-fpan-root]');
    Array.prototype.forEach.call(roots, init);
    if (roots.length) window.fpAnatomyInitialized = true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
