/* ============================================================
   01 — Luxury Product Spotlight (fplx)
   Multi-instance safe. Scoped per [data-fplx-root].

   INTEGRATION CONTRACT (see README):
   - Add-to-cart does NOT perform any transaction. It dispatches a
     cancelable CustomEvent 'fp:add-to-cart' on the component root
     (bubbles: true) with detail: { productId, variantId, color,
     size, quantity, component }. If a host listener calls
     preventDefault(), the component shows no state change at all —
     the host owns the entire cart experience.
   - If unhandled, the component shows a neutral "integration hook"
     state for 2.6s and then resets. It never claims success.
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
  var MAX_QTY = 9;

  function money(cents, currency) {
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'USD' }).format(cents / 100);
    } catch (e) {
      return '$' + (cents / 100).toFixed(2);
    }
  }

  function init(root) {
    if (root.dataset.fplxInitialized === 'true') return;
    instanceCounter += 1;
    namespaceIds(root, '-' + instanceCounter);

    var productNode = root.querySelector('[data-fplx-product]');
    if (!productNode) return;
    var product;
    try { product = JSON.parse(productNode.textContent); } catch (e) { return; }

    var els = {
      title: root.querySelector('[data-fplx-title]'),
      price: root.querySelector('[data-fplx-price]'),
      compare: root.querySelector('[data-fplx-compare]'),
      desc: root.querySelector('[data-fplx-description]'),
      swatches: root.querySelector('[data-fplx-swatches]'),
      sizes: root.querySelector('[data-fplx-sizes]'),
      colorLabel: root.querySelector('[data-fplx-color-label]'),
      sizeLabel: root.querySelector('[data-fplx-size-label]'),
      mediaNote: root.querySelector('[data-fplx-media-note]'),
      qtyOut: root.querySelector('[data-fplx-qty-out]'),
      qtyMinus: root.querySelector('[data-fplx-qty-minus]'),
      qtyPlus: root.querySelector('[data-fplx-qty-plus]'),
      atc: root.querySelector('[data-fplx-atc]'),
      atcLabel: root.querySelector('[data-fplx-atc-label]'),
      hookNote: root.querySelector('[data-fplx-hook-note]'),
      form: root.querySelector('[data-fplx-form]'),
      stage: root.querySelector('[data-fplx-stage]'),
      mainImage: root.querySelector('[data-fplx-main-image]'),
      thumbs: Array.prototype.slice.call(root.querySelectorAll('[data-fplx-thumb]'))
    };

    var state = {
      color: product.options.color[0].value,
      size: product.options.size[product.options.size.length - 1].value,
      qty: 1,
      hookTimer: null
    };

    /* ---------- render static product facts ---------- */
    if (els.title) els.title.textContent = product.title;
    if (els.desc) els.desc.textContent = product.description;

    /* ---------- option controls ---------- */
    function buildSwatches() {
      els.swatches.innerHTML = '';
      product.options.color.forEach(function (opt) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'fplx-swatch';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', opt.value === state.color ? 'true' : 'false');
        b.setAttribute('aria-label', 'Colour ' + opt.label + (opt.available === false ? ' — sold out' : ''));
        b.title = opt.label;
        b.style.setProperty('--fplx-swatch-color', opt.swatch);
        b.dataset.value = opt.value;
        if (opt.available === false) b.classList.add('is-unavailable');
        b.addEventListener('click', function () {
          state.color = opt.value;
          syncOptions();
        });
        els.swatches.appendChild(b);
      });
    }

    function buildSizes() {
      els.sizes.innerHTML = '';
      product.options.size.forEach(function (opt) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'fplx-size';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', opt.value === state.size ? 'true' : 'false');
        b.textContent = opt.label;
        b.dataset.value = opt.value;
        b.addEventListener('click', function () {
          state.size = opt.value;
          syncOptions();
        });
        els.sizes.appendChild(b);
      });
    }

    function currentVariant() {
      return product.variants.filter(function (v) {
        return v.color === state.color && v.size === state.size;
      })[0] || null;
    }

    function syncOptions() {
      // checked states
      Array.prototype.forEach.call(els.swatches.children, function (b) {
        b.setAttribute('aria-checked', b.dataset.value === state.color ? 'true' : 'false');
      });
      Array.prototype.forEach.call(els.sizes.children, function (b) {
        b.setAttribute('aria-checked', b.dataset.value === state.size ? 'true' : 'false');
      });

      // labels
      var colorOpt = product.options.color.filter(function (o) { return o.value === state.color; })[0];
      var sizeOpt = product.options.size.filter(function (o) { return o.value === state.size; })[0];
      if (els.colorLabel && colorOpt) els.colorLabel.textContent = colorOpt.label;
      if (els.sizeLabel && sizeOpt) els.sizeLabel.textContent = sizeOpt.label;

      // size availability depends on colour
      product.options.size.forEach(function (opt, i) {
        var v = product.variants.filter(function (x) { return x.color === state.color && x.size === opt.value; })[0];
        var btn = els.sizes.children[i];
        if (!btn) return;
        var unavailable = !v || v.available === false;
        btn.classList.toggle('is-unavailable', unavailable);
        btn.setAttribute('aria-label', 'Size ' + opt.label + (unavailable ? ' — sold out' : ''));
      });

      // media honesty note
      if (els.mediaNote) {
        if (state.color !== 'noir' && product.mediaNote) {
          els.mediaNote.hidden = false;
          els.mediaNote.textContent = product.mediaNote;
        } else {
          els.mediaNote.hidden = true;
        }
      }

      // variant facts
      var variant = currentVariant();
      if (variant) {
        els.price.textContent = money(variant.price, product.currency);
        if (product.compareAtPrice) {
          els.compare.hidden = false;
          els.compare.textContent = money(product.compareAtPrice, product.currency);
        }
        var soldOut = variant.available === false;
        els.atc.disabled = soldOut;
        els.atcLabel.textContent = soldOut ? 'Sold out' : 'Add to cart';
      }

      clearHookState();
    }

    /* ---------- quantity ---------- */
    function setQty(n) {
      state.qty = Math.max(1, Math.min(MAX_QTY, n));
      els.qtyOut.textContent = String(state.qty);
      els.qtyMinus.disabled = state.qty <= 1;
      els.qtyPlus.disabled = state.qty >= MAX_QTY;
    }
    els.qtyMinus.addEventListener('click', function () { setQty(state.qty - 1); });
    els.qtyPlus.addEventListener('click', function () { setQty(state.qty + 1); });

    /* ---------- add to cart: documented integration hook ---------- */
    function clearHookState() {
      if (state.hookTimer) { clearTimeout(state.hookTimer); state.hookTimer = null; }
      els.atc.classList.remove('is-hook');
      if (!els.atc.disabled) els.atcLabel.textContent = 'Add to cart';
      els.hookNote.textContent = '';
    }

    els.form.addEventListener('submit', function (e) {
      e.preventDefault();
      var variant = currentVariant();
      if (!variant || variant.available === false) return;

      var detail = {
        productId: product.id,
        variantId: variant.id,
        color: state.color,
        size: state.size,
        quantity: state.qty,
        component: '01-luxury-product-spotlight'
      };
      var event = new CustomEvent('fp:add-to-cart', {
        bubbles: true,
        cancelable: true,
        detail: detail
      });
      var notPrevented = root.dispatchEvent(event);

      if (!notPrevented) {
        // Host platform intercepted — it owns all further UX.
        return;
      }

      // Unhandled demo state — neutral, never claims success.
      els.atc.classList.add('is-hook');
      els.atcLabel.textContent = 'Integration hook';
      els.hookNote.innerHTML = '<strong>Demo:</strong> no cart is connected. Listen for the cancelable <strong>fp:add-to-cart</strong> event — see README.';
      if (state.hookTimer) clearTimeout(state.hookTimer);
      state.hookTimer = setTimeout(clearHookState, HOOK_RESET_MS);
    });

    /* ---------- image switching ---------- */
    function setActiveThumb(btn) {
      els.thumbs.forEach(function (t) {
        t.classList.toggle('is-active', t === btn);
        t.setAttribute('aria-pressed', t === btn ? 'true' : 'false');
      });
    }

    els.thumbs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.classList.contains('is-active')) return;
        var stage = els.stage;
        stage.classList.add('is-switching');
        var swap = function () {
          els.mainImage.src = btn.dataset.full;
          els.mainImage.srcset = btn.dataset.srcset;
          els.mainImage.alt = btn.dataset.alt;
          var done = function () {
            stage.classList.remove('is-switching');
            els.mainImage.removeEventListener('load', done);
          };
          els.mainImage.addEventListener('load', done);
          if (els.mainImage.complete) done();
        };
        setTimeout(swap, 180);
        setActiveThumb(btn);
      });
    });

    /* ---------- hover zoom (fine pointers only) ---------- */
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    function zoomAllowed() { return finePointer.matches; }

    els.stage.addEventListener('pointermove', function (e) {
      if (!zoomAllowed() || e.pointerType !== 'mouse') return;
      var rect = els.stage.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width) * 100;
      var y = ((e.clientY - rect.top) / rect.height) * 100;
      els.stage.style.setProperty('--fplx-zoom-x', x.toFixed(2) + '%');
      els.stage.style.setProperty('--fplx-zoom-y', y.toFixed(2) + '%');
    });
    els.stage.addEventListener('pointerenter', function (e) {
      if (zoomAllowed() && e.pointerType === 'mouse') els.stage.classList.add('is-zoomed');
    });
    els.stage.addEventListener('pointerleave', function () {
      els.stage.classList.remove('is-zoomed');
    });
    // touch devices: no zoom-on-touch (keeps scrolling natural); hint hidden via CSS.

    /* ---------- boot ---------- */
    buildSwatches();
    buildSizes();
    setQty(1);
    syncOptions();

    root.dataset.fplxInitialized = 'true';
  }

  function boot() {
    var roots = document.querySelectorAll('[data-fplx-root]');
    Array.prototype.forEach.call(roots, init);
    if (roots.length) window.fpLuxuryInitialized = true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
