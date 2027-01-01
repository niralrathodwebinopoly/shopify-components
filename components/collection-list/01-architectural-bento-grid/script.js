/* ==========================================================================
   CL-01 — Architectural Bento Grid
   Progressive enhancement: masked reveals on scroll into view.
   The component is fully usable without JavaScript.
   ========================================================================== */
(function () {
  'use strict';

  var roots = document.querySelectorAll('[data-clb]');
  if (!roots.length) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  roots.forEach(function (root) {
    if (root.dataset.clbInitialized === 'true') return;
    root.dataset.clbInitialized = 'true';
    root.classList.add('clb--enhanced');

    var revealItems = root.querySelectorAll('[data-clb-reveal]');
    var animationsOn = root.getAttribute('data-clb-animations') !== 'off';

    function showAll() {
      revealItems.forEach(function (item) {
        item.classList.add('is-inview');
      });
    }

    if (!animationsOn || reduceMotion.matches || !('IntersectionObserver' in window)) {
      showAll();
    } else {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

      revealItems.forEach(function (item) {
        observer.observe(item);
      });

      reduceMotion.addEventListener('change', function (event) {
        if (event.matches) showAll();
      });
    }

    root.dispatchEvent(new CustomEvent('clb:ready', {
      bubbles: true,
      cancelable: true,
      detail: { component: 'architectural-bento-grid', tiles: root.querySelectorAll('.clb__tile').length }
    }));
  });

  window.clBentoInitialized = true;
})();
