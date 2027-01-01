/* ============================================================
   02 — Interactive 360° Showcase (fpro)
   Image-sequence rotation engine. Multi-instance safe.
   Scoped per [data-fpro-root].

   Frames: genuine turntable sequence rendered offline (see README).
   No runtime 3D library — playback is a canvas image sequence.
   ATC: cancelable 'fp:add-to-cart' integration hook.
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
  var PX_PER_FRAME = 9;        // drag sensitivity — px of horizontal travel per frame step
  var INERTIA_FRICTION = 0.94; // velocity decay per rAF tick
  var ZOOM_SCALE = 2.1;

  function money(cents, currency) {
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'USD' }).format(cents / 100);
    } catch (e) {
      return '$' + (cents / 100).toFixed(2);
    }
  }

  function init(root) {
    if (root.dataset.fproInitialized === 'true') return;
    instanceCounter += 1;
    namespaceIds(root, '-' + instanceCounter);

    var node = root.querySelector('[data-fpro-product]');
    if (!node) return;
    var product;
    try { product = JSON.parse(node.textContent); } catch (e) { return; }

    var stage = root.querySelector('[data-fpro-stage]');
    var staticImg = root.querySelector('[data-fpro-static]');
    var canvas = root.querySelector('[data-fpro-canvas]');
    var loader = root.querySelector('[data-fpro-loader]');
    var loaderBar = root.querySelector('[data-fpro-loader-bar]');
    var status = root.querySelector('[data-fpro-status]');
    var prevBtn = root.querySelector('[data-fpro-prev]');
    var nextBtn = root.querySelector('[data-fpro-next]');
    var zoomBtn = root.querySelector('[data-fpro-zoom]');
    var price = root.querySelector('[data-fpro-price]');
    var desc = root.querySelector('[data-fpro-desc]');
    var frameNote = root.querySelector('[data-fpro-frame-note]');
    var form = root.querySelector('[data-fpro-form]');
    var atc = root.querySelector('[data-fpro-atc]');
    var atcLabel = root.querySelector('[data-fpro-atc-label]');
    var hookNote = root.querySelector('[data-fpro-hook-note]');

    if (price) price.textContent = money(product.price, product.currency);
    if (desc) desc.textContent = product.description;
    if (frameNote && product.note) {
      frameNote.hidden = false;
      frameNote.textContent = product.note;
    }

    var COUNT = product.frameCount || 24;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    var state = {
      frame: 0,
      dragging: false,
      dragStartX: 0,
      dragStartFrame: 0,
      velocity: 0,
      lastMoveX: 0,
      lastMoveT: 0,
      rafId: null,
      zoomed: false,
      zoomX: 0.5,
      zoomY: 0.5,
      interacted: false,
      hookTimer: null
    };

    /* ---------- frame loading ---------- */
    var frames = new Array(COUNT);   // Image objects, possibly not yet loaded
    var loaded = new Array(COUNT).fill(false);
    var loadedCount = 0;

    function frameUrl(i, ext) {
      var n = (i < 10 ? '0' + i : '' + i);
      return 'assets/frames/frame-' + n + '-720w.' + ext;
    }

    function loadFrame(i) {
      if (frames[i]) return;
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () {
        loaded[i] = true;
        loadedCount++;
        if (loaderBar) loaderBar.style.width = Math.round((loadedCount / COUNT) * 100) + '%';
        if (loadedCount === COUNT && loader) loader.classList.add('is-done');
        if (i === state.frame) draw();
      };
      img.onerror = function () {
        // webp failed — fall back to jpeg
        if (!img.dataset.fbk) {
          img.dataset.fbk = '1';
          img.src = frameUrl(i, 'jpg');
        }
      };
      img.src = frameUrl(i, 'webp');
      frames[i] = img;
    }

    // frame 0 immediately, the rest progressively after first paint
    loadFrame(0);
    var preloadIndex = 1;
    function preloadStep() {
      if (preloadIndex >= COUNT) return;
      loadFrame(preloadIndex);
      preloadIndex++;
      if (preloadIndex < COUNT) {
        if ('requestIdleCallback' in window) {
          requestIdleCallback(preloadStep, { timeout: 900 });
        } else {
          setTimeout(preloadStep, 120);
        }
      }
    }
    if (document.readyState === 'complete') {
      setTimeout(preloadStep, 400);
    } else {
      window.addEventListener('load', function () { setTimeout(preloadStep, 300); });
      setTimeout(preloadStep, 2500); // guarantee even if load never fires in odd embeds
    }

    /* ---------- canvas rendering ---------- */
    var ctx = canvas.getContext('2d');

    function sizeCanvas() {
      var rect = stage.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      draw();
    }

    function coverDraw(img) {
      var cw = canvas.width, ch = canvas.height;
      if (!cw || !ch) return;
      var iw = img.naturalWidth, ih = img.naturalHeight;
      if (!iw || !ih) return;
      var scale = Math.max(cw / iw, ch / ih);
      var dw = iw * scale, dh = ih * scale;
      var dx = (cw - dw) / 2, dy = (ch - dh) / 2;

      ctx.fillStyle = '#232028';
      ctx.fillRect(0, 0, cw, ch);

      if (state.zoomed) {
        // scale the cover-drawn image by z and place the stored focal
        // point at canvas centre, clamped so no void ever shows
        var z = ZOOM_SCALE;
        var zw = dw * z, zh = dh * z;
        var ox = cw / 2 - (dx + dw * state.zoomX) * z;
        var oy = ch / 2 - (dy + dh * state.zoomY) * z;
        ox = Math.max(cw - zw, Math.min(0, ox));
        oy = Math.max(ch - zh, Math.min(0, oy));
        ctx.drawImage(img, ox, oy, zw, zh);
      } else {
        ctx.drawImage(img, dx, dy, dw, dh);
      }
    }

    function draw() {
      var img = frames[state.frame];
      if (img && loaded[state.frame]) {
        coverDraw(img);
      } else if (loaded[0] && frames[0]) {
        coverDraw(frames[0]); // nearest-ready fallback keeps the stage alive
      }
    }

    /* ---------- rotation control ---------- */
    function setFrame(i, announce) {
      var next = ((i % COUNT) + COUNT) % COUNT;
      if (next === state.frame) return;
      state.frame = next;
      if (!loaded[next]) loadFrame(next);
      // prefetch neighbours for smooth stepping
      loadFrame((next + 1) % COUNT);
      loadFrame((next - 1 + COUNT) % COUNT);
      draw();
      if (announce !== false && status) {
        status.textContent = 'Frame ' + (next + 1 < 10 ? '0' : '') + (next + 1) + ' of ' + COUNT;
      }
    }

    function stepFrames(delta) {
      markInteracted();
      stopInertia();
      setFrame(state.frame + delta);
    }

    function markInteracted() {
      if (!state.interacted) {
        state.interacted = true;
        stage.classList.add('has-interacted');
      }
    }

    /* inertia */
    function stopInertia() {
      if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = null; }
      state.velocity = 0;
    }

    function startInertia() {
      if (reduceMotion.matches) return; // no fling motion for reduced-motion users
      if (Math.abs(state.velocity) < 0.4) return;
      var carry = 0;
      var tick = function () {
        state.velocity *= INERTIA_FRICTION;
        if (Math.abs(state.velocity) < 0.35) { state.rafId = null; return; }
        carry += state.velocity / PX_PER_FRAME;
        var whole = carry < 0 ? Math.ceil(carry) : Math.floor(carry);
        if (whole !== 0) {
          carry -= whole;
          setFrame(state.frame + whole, true);
        }
        state.rafId = requestAnimationFrame(tick);
      };
      state.rafId = requestAnimationFrame(tick);
    }

    /* pointer drag */
    stage.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      state.dragging = true;
      state.dragStartX = e.clientX;
      state.dragStartFrame = state.frame;
      state.lastMoveX = e.clientX;
      state.lastMoveT = performance.now();
      state.velocity = 0;
      stopInertia();
      stage.classList.add('is-dragging');
      if (stage.setPointerCapture && e.pointerId !== undefined) {
        try { stage.setPointerCapture(e.pointerId); } catch (err) { /* unsupported */ }
      }
      markInteracted();
      e.preventDefault();
    });

    stage.addEventListener('pointermove', function (e) {
      // zoom focal tracking (also while not dragging)
      var rect = stage.getBoundingClientRect();
      state.zoomX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      state.zoomY = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      if (state.zoomed) draw();

      if (!state.dragging) return;
      var dx = e.clientX - state.dragStartX;
      var frameDelta = Math.round(dx / PX_PER_FRAME);
      if (frameDelta !== 0) {
        setFrame(state.dragStartFrame + frameDelta);
      }
      var now = performance.now();
      var dt = now - state.lastMoveT;
      if (dt > 0) {
        state.velocity = ((e.clientX - state.lastMoveX) / dt) * 16.7; // px per frame-tick
      }
      state.lastMoveX = e.clientX;
      state.lastMoveT = now;
    });

    function endDrag() {
      if (!state.dragging) return;
      state.dragging = false;
      stage.classList.remove('is-dragging');
      startInertia();
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    /* keyboard on the stage */
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepFrames(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepFrames(1); }
      else if (e.key === 'Home') { e.preventDefault(); markInteracted(); setFrame(0); }
      else if (e.key === 'End') { e.preventDefault(); markInteracted(); setFrame(COUNT - 1); }
    });

    if (prevBtn) prevBtn.addEventListener('click', function () { stepFrames(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { stepFrames(1); });

    /* zoom */
    if (zoomBtn) {
      zoomBtn.addEventListener('click', function () {
        state.zoomed = !state.zoomed;
        zoomBtn.setAttribute('aria-pressed', state.zoomed ? 'true' : 'false');
        zoomBtn.setAttribute('aria-label', state.zoomed ? 'Zoom out' : 'Zoom in on the product');
        markInteracted();
        draw();
      });
    }

    /* resize */
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function () { sizeCanvas(); });
      ro.observe(stage);
    } else {
      window.addEventListener('resize', sizeCanvas);
    }

    /* ---------- enhance: swap static image for canvas ---------- */
    staticImg.hidden = true;
    canvas.hidden = false;
    sizeCanvas();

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
          detail: { productId: product.id, variantId: product.id, quantity: 1, component: '02-interactive-360-showcase' }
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

    root.dataset.fproInitialized = 'true';
  }

  function boot() {
    var roots = document.querySelectorAll('[data-fpro-root]');
    Array.prototype.forEach.call(roots, init);
    if (roots.length) window.fpRotationInitialized = true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
