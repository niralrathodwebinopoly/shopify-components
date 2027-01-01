/* ==========================================================================
   CL-05 — Floating Category Gallery
   Progressive enhancement only — the gallery is fully usable as plain links.
   JavaScript enables the floating idle motion when allowed.
   ========================================================================== */
(function () {
  'use strict';

  var roots = document.querySelectorAll('[data-clg]');
  if (!roots.length) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function sync(root) {
    if (reduceMotion.matches) {
      root.setAttribute('data-clg-float-state', 'resting');
    } else {
      root.setAttribute('data-clg-float-state', root.getAttribute('data-clg-float') === 'on' ? 'floating' : 'off');
    }
  }

  roots.forEach(function (root) {
    if (root.dataset.clgInitialized === 'true') return;
    root.dataset.clgInitialized = 'true';

    if (!reduceMotion.matches) {
      root.classList.add('clg--enhanced');
    }

    reduceMotion.addEventListener('change', function (event) {
      if (event.matches) {
        root.classList.remove('clg--enhanced');
      } else {
        root.classList.add('clg--enhanced');
      }
      sync(root);
    });

    sync(root);

    root.dispatchEvent(new CustomEvent('clg:ready', {
      bubbles: true,
      cancelable: true,
      detail: { component: 'floating-category-gallery', items: root.querySelectorAll('.clg__item').length }
    }));
  });

  window.clGalleryInitialized = true;
})();
