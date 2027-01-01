/* ==========================================================================
   CL-03 — Kinetic Accordion Categories
   Activation engine: hover (fine pointers), click/touch and keyboard focus.
   Every panel is a real link — the component navigates even without JS.
   ========================================================================== */
(function () {
  'use strict';

  var roots = document.querySelectorAll('[data-cla]');
  if (!roots.length) return;

  var fineHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  roots.forEach(function (root) {
    if (root.dataset.claInitialized === 'true') return;
    root.dataset.claInitialized = 'true';
    root.classList.add('cla--enhanced');

    var items = Array.prototype.slice.call(root.querySelectorAll('[data-cla-item]'));
    if (!items.length) return;

    var hoverEnabled = root.getAttribute('data-cla-hover') !== 'off';

    function activeItem() {
      return root.querySelector('[data-cla-item][data-active="true"]') || items[0];
    }

    function activate(item, source) {
      if (!item || item.getAttribute('data-active') === 'true') return;
      items.forEach(function (other) {
        other.setAttribute('data-active', other === item ? 'true' : 'false');
      });
      root.dispatchEvent(new CustomEvent('cla:change', {
        bubbles: true,
        cancelable: true,
        detail: {
          component: 'kinetic-accordion',
          index: items.indexOf(item),
          source: source || 'programmatic'
        }
      }));
    }

    items.forEach(function (item) {
      var hit = item.querySelector('[data-cla-hit]');
      if (!hit) return;

      /* Touch and mouse click: first tap on a collapsed panel expands it.
         On desktop hover usually expands first, so clicks navigate directly. */
      hit.addEventListener('click', function (event) {
        if (item.getAttribute('data-active') !== 'true') {
          event.preventDefault();
          activate(item, 'click');
        }
      });

      /* Hover expansion for fine pointers */
      if (hoverEnabled) {
        item.addEventListener('mouseenter', function () {
          if (fineHover.matches) activate(item, 'hover');
        });
      }

      /* Keyboard parity: moving focus onto a panel opens it */
      hit.addEventListener('focus', function () {
        activate(item, 'focus');
      });
    });

    /* Pointer leaving the accordion keeps the last open panel — no collapse flicker */

    root.dispatchEvent(new CustomEvent('cla:ready', {
      bubbles: true,
      cancelable: true,
      detail: { component: 'kinetic-accordion', panels: items.length, active: items.indexOf(activeItem()) }
    }));
  });

  window.clAccordionInitialized = true;
})();
