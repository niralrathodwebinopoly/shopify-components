/* ==========================================================================
   CL-04 — Editorial Interactive Category Index
   Synchronizes the typographic index with the image preview.
   Rows are real links — navigation works without JavaScript.
   ========================================================================== */
(function () {
  'use strict';

  var roots = document.querySelectorAll('[data-cli]');
  if (!roots.length) return;

  var fineHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  roots.forEach(function (root) {
    if (root.dataset.cliInitialized === 'true') return;
    root.dataset.cliInitialized = 'true';
    root.classList.add('cli--enhanced');

    var rows = Array.prototype.slice.call(root.querySelectorAll('[data-cli-row]'));
    var previewImgs = Array.prototype.slice.call(root.querySelectorAll('[data-cli-preview-img]'));
    var caption = root.querySelector('[data-cli-preview-caption]');
    if (!rows.length) return;

    var tapMode = root.getAttribute('data-cli-tap') || 'preview-first';
    var captions = {
      train: 'Train — studio strength',
      run: 'Run — lightweight distance',
      studio: 'Studio — close to the body',
      recover: 'Recover — the day after',
      outdoor: 'Outdoor — changeable weather'
    };

    function activate(row, source) {
      if (!row || row.getAttribute('data-active') === 'true') return;
      var key = row.getAttribute('data-key');
      rows.forEach(function (other) {
        other.setAttribute('data-active', other === row ? 'true' : 'false');
      });
      previewImgs.forEach(function (img) {
        img.setAttribute('data-active', img.getAttribute('data-cli-preview-img') === key ? 'true' : 'false');
      });
      if (caption && captions[key]) caption.textContent = captions[key];
      root.dispatchEvent(new CustomEvent('cli:change', {
        bubbles: true,
        cancelable: true,
        detail: { component: 'editorial-category-index', key: key, index: rows.indexOf(row), source: source || 'programmatic' }
      }));
    }

    rows.forEach(function (row) {
      var link = row.querySelector('.cli__row-link');
      if (!link) return;

      link.addEventListener('mouseenter', function () {
        if (fineHover.matches) activate(row, 'hover');
      });

      link.addEventListener('focus', function () {
        activate(row, 'focus');
      });

      /* Touch: optionally let the first tap preview and the second navigate */
      link.addEventListener('click', function (event) {
        if (tapMode === 'preview-first' && !fineHover.matches && row.getAttribute('data-active') !== 'true') {
          event.preventDefault();
          activate(row, 'tap');
        }
      });
    });

    root.dispatchEvent(new CustomEvent('cli:ready', {
      bubbles: true,
      cancelable: true,
      detail: { component: 'editorial-category-index', rows: rows.length }
    }));
  });

  window.clIndexInitialized = true;
})();
