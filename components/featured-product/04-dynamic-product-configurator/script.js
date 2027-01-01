/* ============================================================
   04 — Dynamic Product Configurator (fpcf)
   Multi-instance safe. Scoped per [data-fpcf-root].
   ALL rendered facts derive from the single product record.

   INTEGRATION CONTRACT: add-to-cart dispatches cancelable
   'fp:add-to-cart' (bubbles) with detail { productId, variantId,
   color, size, quantity, component }. Never simulates a transaction.
   See README.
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
    if (root.dataset.fpcfInitialized === 'true') return;
    instanceCounter += 1;
    namespaceIds(root, '-' + instanceCounter);

    var node = root.querySelector('[data-fpcf-product]');
    if (!node) return;
    var product;
    try { product = JSON.parse(node.textContent); } catch (e) { return; }

    var els = {
      title: root.querySelector('[data-fpcf-title]'),
      desc: root.querySelector('[data-fpcf-desc]'),
      price: root.querySelector('[data-fpcf-price]'),
      compare: root.querySelector('[data-fpcf-compare]'),
      save: root.querySelector('[data-fpcf-save]'),
      availability: root.querySelector('[data-fpcf-availability]'),
      swatches: root.querySelector('[data-fpcf-swatches]'),
      sizes: root.querySelector('[data-fpcf-sizes]'),
      colorLabel: root.querySelector('[data-fpcf-color-label]'),
      sizeLabel: root.querySelector('[data-fpcf-size-label]'),
      qtyOut: root.querySelector('[data-fpcf-qty-out]'),
      qtyMinus: root.querySelector('[data-fpcf-qty-minus]'),
      qtyPlus: root.querySelector('[data-fpcf-qty-plus]'),
      atc: root.querySelector('[data-fpcf-atc]'),
      atcLabel: root.querySelector('[data-fpcf-atc-label]'),
      hookNote: root.querySelector('[data-fpcf-hook-note]'),
      form: root.querySelector('[data-fpcf-form]'),
      imgA: root.querySelector('[data-fpcf-image-a]'),
      imgB: root.querySelector('[data-fpcf-image-b]')
    };

    var state = {
      color: product.options.color[0].value,
      size: product.options.size[0].value,
      qty: 1,
      hookTimer: null
    };

    if (els.title) els.title.textContent = product.title;
    if (els.desc) els.desc.textContent = product.description;

    /* ---------- image switching — dual-layer crossfade ---------- */
    function syncImage() {
      var img = product.images[state.color];
      if (!img) return;
      var front = els.imgA.classList.contains('is-front') ? els.imgA : els.imgB;
      var back = front === els.imgA ? els.imgB : els.imgA;

      if (front.getAttribute('src') === img.src) {
        // already showing the right image (e.g. boot state)
        front.alt = img.alt;
        front.classList.add('is-front');
        back.classList.remove('is-front');
        back.setAttribute('aria-hidden', 'true');
        front.removeAttribute('aria-hidden');
        return;
      }

      var swap = function () {
        back.src = img.src;
        back.srcset = img.srcset;
        back.alt = img.alt;
        var show = function () {
          back.classList.add('is-front');
          back.removeAttribute('aria-hidden');
          front.classList.remove('is-front');
          front.setAttribute('aria-hidden', 'true');
          back.removeEventListener('load', show);
        };
        back.addEventListener('load', show);
        if (back.complete && back.naturalWidth) show();
      };
      swap();
    }

    /* ---------- option controls ---------- */
    function buildSwatches() {
      els.swatches.innerHTML = '';
      product.options.color.forEach(function (opt) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'fpcf-swatch';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', opt.value === state.color ? 'true' : 'false');
        b.setAttribute('aria-label', 'Colour ' + opt.label);
        b.title = opt.label;
        b.style.setProperty('--fpcf-swatch-color', opt.swatch);
        b.dataset.value = opt.value;
        b.addEventListener('click', function () {
          if (state.color === opt.value) return;
          state.color = opt.value;
          sync();
        });
        els.swatches.appendChild(b);
      });
    }

    function buildSizes() {
      els.sizes.innerHTML = '';
      product.options.size.forEach(function (opt) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'fpcf-size';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', opt.value === state.size ? 'true' : 'false');
        b.textContent = opt.label;
        b.dataset.value = opt.value;
        b.addEventListener('click', function () {
          if (state.size === opt.value) return;
          state.size = opt.value;
          sync();
        });
        els.sizes.appendChild(b);
      });
    }

    function currentVariant() {
      return product.variants.filter(function (v) {
        return v.color === state.color && v.size === state.size;
      })[0] || null;
    }

    function sync() {
      Array.prototype.forEach.call(els.swatches.children, function (b) {
        b.setAttribute('aria-checked', b.dataset.value === state.color ? 'true' : 'false');
      });
      Array.prototype.forEach.call(els.sizes.children, function (b) {
        b.setAttribute('aria-checked', b.dataset.value === state.size ? 'true' : 'false');
      });

      var colorOpt = product.options.color.filter(function (o) { return o.value === state.color; })[0];
      var sizeOpt = product.options.size.filter(function (o) { return o.value === state.size; })[0];
      if (els.colorLabel && colorOpt) els.colorLabel.textContent = colorOpt.label;
      if (els.sizeLabel && sizeOpt) els.sizeLabel.textContent = sizeOpt.label;

      // per-size availability under the current colour
      product.options.size.forEach(function (opt, i) {
        var v = product.variants.filter(function (x) { return x.color === state.color && x.size === opt.value; })[0];
        var btn = els.sizes.children[i];
        if (!btn) return;
        var unavailable = !v || v.available === false;
        btn.classList.toggle('is-unavailable', unavailable);
        btn.setAttribute('aria-label', 'Size ' + opt.label + (unavailable ? ' — sold out' : ''));
      });

      var variant = currentVariant();
      if (!variant) return;

      els.price.textContent = money(variant.price, product.currency);
      if (variant.compareAt) {
        els.compare.hidden = false;
        els.compare.textContent = money(variant.compareAt, product.currency);
        var saved = variant.compareAt - variant.price;
        els.save.hidden = false;
        els.save.textContent = 'Save ' + money(saved, product.currency);
      } else {
        els.compare.hidden = true;
        els.save.hidden = true;
      }

      var soldOut = variant.available === false;
      els.availability.textContent = soldOut
        ? 'Sold out in this combination — demo availability state.'
        : 'In stock — demo availability state.';
      els.availability.classList.toggle('is-out', soldOut);
      els.availability.classList.toggle('is-in', !soldOut);

      els.atc.disabled = soldOut;
      els.atcLabel.textContent = soldOut ? 'Sold out' : 'Add to cart';

      syncImage();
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

    /* ---------- add to cart hook ---------- */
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

      var event = new CustomEvent('fp:add-to-cart', {
        bubbles: true,
        cancelable: true,
        detail: {
          productId: product.id,
          variantId: variant.id,
          color: state.color,
          size: state.size,
          quantity: state.qty,
          component: '04-dynamic-product-configurator'
        }
      });
      var notPrevented = root.dispatchEvent(event);
      if (!notPrevented) return;

      els.atc.classList.add('is-hook');
      els.atcLabel.textContent = 'Integration hook';
      els.hookNote.innerHTML = '<strong>Demo:</strong> no cart is connected. Listen for the cancelable <strong>fp:add-to-cart</strong> event — see README.';
      if (state.hookTimer) clearTimeout(state.hookTimer);
      state.hookTimer = setTimeout(clearHookState, HOOK_RESET_MS);
    });

    /* ---------- boot ---------- */
    buildSwatches();
    buildSizes();
    setQty(1);
    sync();

    root.dataset.fpcfInitialized = 'true';
  }

  function boot() {
    var roots = document.querySelectorAll('[data-fpcf-root]');
    Array.prototype.forEach.call(roots, init);
    if (roots.length) window.fpConfiguratorInitialized = true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
