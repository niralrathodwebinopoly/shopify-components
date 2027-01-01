/* ============================================================
   05 — Cinematic Product Experience (fpci)
   Multi-instance safe. Scoped per [data-fpci-root].

   Video: user-initiated only — never autoplays. Reduced-motion
   users always receive the static poster state.
   ATC: cancelable 'fp:add-to-cart' integration hook. See README.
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
    if (root.dataset.fpciInitialized === 'true') return;
    instanceCounter += 1;
    namespaceIds(root, '-' + instanceCounter);

    var node = root.querySelector('[data-fpci-product]');
    if (!node) return;
    var product;
    try { product = JSON.parse(node.textContent); } catch (e) { return; }

    var els = {
      title: root.querySelector('[data-fpci-title]'),
      lede: root.querySelector('[data-fpci-lede]'),
      benefits: root.querySelector('[data-fpci-benefits]'),
      sizes: root.querySelector('[data-fpci-sizes]'),
      price: root.querySelector('[data-fpci-price]'),
      atc: root.querySelector('[data-fpci-atc]'),
      atcLabel: root.querySelector('[data-fpci-atc-label]'),
      hookNote: root.querySelector('[data-fpci-hook-note]'),
      form: root.querySelector('[data-fpci-form]'),
      stage: root.querySelector('[data-fpci-stage]'),
      video: root.querySelector('[data-fpci-video]'),
      toggle: root.querySelector('[data-fpci-toggle]')
    };

    var state = { variant: 0, hookTimer: null };

    /* ---------- product facts ---------- */
    if (els.title) els.title.textContent = product.title;
    if (els.lede) els.lede.textContent = product.lede;

    product.benefits.forEach(function (b) {
      var li = document.createElement('li');
      li.textContent = b;
      els.benefits.appendChild(li);
    });

    function currentVariant() { return product.variants[state.variant]; }

    function buildSizes() {
      els.sizes.innerHTML = '';
      product.variants.forEach(function (v, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'fpci-size';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', i === state.variant ? 'true' : 'false');
        b.textContent = v.label;
        b.addEventListener('click', function () {
          if (state.variant === i) return;
          state.variant = i;
          syncVariant();
        });
        els.sizes.appendChild(b);
      });
    }

    function syncVariant() {
      Array.prototype.forEach.call(els.sizes.children, function (b, i) {
        b.setAttribute('aria-checked', i === state.variant ? 'true' : 'false');
      });
      els.price.textContent = money(currentVariant().price, product.currency);
      clearHookState();
    }

    /* ---------- video ---------- */
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function syncToggleUI() {
      var playing = !els.video.paused && !els.video.ended;
      els.stage.classList.toggle('is-playing', playing);
      els.toggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
      els.toggle.setAttribute('aria-label', playing ? 'Pause demonstration video' : 'Play demonstration video');
    }

    els.toggle.addEventListener('click', function () {
      if (els.video.paused || els.video.ended) {
        var p = els.video.play();
        if (p && p.catch) p.catch(function () { /* playback blocked — UI stays in poster state */ });
      } else {
        els.video.pause();
      }
    });
    // allow clicking the video itself too
    els.video.addEventListener('click', function () {
      if (!els.video.paused) els.video.pause();
    });
    els.video.addEventListener('play', syncToggleUI);
    els.video.addEventListener('pause', syncToggleUI);
    els.video.addEventListener('ended', syncToggleUI);

    // reduced-motion users never get motion: if the preference changes
    // while playing, pause and restore the poster state.
    function onMotionPrefChange() {
      if (reduceMotion.matches && !els.video.paused) els.video.pause();
    }
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', onMotionPrefChange);

    /* ---------- add to cart hook ---------- */
    function clearHookState() {
      if (state.hookTimer) { clearTimeout(state.hookTimer); state.hookTimer = null; }
      els.atc.classList.remove('is-hook');
      els.atcLabel.textContent = 'Add to cart';
      els.hookNote.textContent = '';
    }

    els.form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = currentVariant();
      var event = new CustomEvent('fp:add-to-cart', {
        bubbles: true,
        cancelable: true,
        detail: {
          productId: product.id,
          variantId: v.id,
          size: v.label,
          quantity: 1,
          component: '05-cinematic-product-experience'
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

    /* ---------- reveal animation ---------- */
    root.classList.add('is-enhanced');
    var revealItems = Array.prototype.slice.call(root.querySelectorAll('[data-fpci-reveal]'));
    revealItems.forEach(function (item, i) {
      item.style.setProperty('--fpci-reveal-delay', (i * 70) + 'ms');
    });

    if ('IntersectionObserver' in window && !reduceMotion.matches) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            root.classList.add('is-revealed');
            io.disconnect();
          }
        });
      }, { threshold: 0.18 });
      io.observe(root);
    } else {
      root.classList.add('is-revealed');
    }

    /* ---------- boot ---------- */
    buildSizes();
    syncVariant();
    syncToggleUI();

    root.dataset.fpciInitialized = 'true';
  }

  function boot() {
    var roots = document.querySelectorAll('[data-fpci-root]');
    Array.prototype.forEach.call(roots, init);
    if (roots.length) window.fpCinematicInitialized = true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
