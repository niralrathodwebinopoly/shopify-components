/* ==========================================================================
   CL-02 — Immersive 3D Category Carousel
   Native scroll-snap foundation enhanced with CSS 3D depth.
   No autoplay. Fully usable without JavaScript as a horizontal card strip.
   ========================================================================== */
(function () {
  'use strict';

  var roots = document.querySelectorAll('[data-clc]');
  if (!roots.length) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  roots.forEach(function (root) {
    if (root.dataset.clcInitialized === 'true') return;
    root.dataset.clcInitialized = 'true';
    root.classList.add('clc--enhanced');

    var track = root.querySelector('[data-clc-track]');
    var slides = Array.prototype.slice.call(root.querySelectorAll('[data-clc-slide]'));
    var prevBtn = root.querySelector('[data-clc-prev]');
    var nextBtn = root.querySelector('[data-clc-next]');
    var panelCopy = root.querySelector('[data-clc-panel]');
    var panelName = root.querySelector('[data-clc-panel-name]');
    var panelNote = root.querySelector('[data-clc-panel-note]');
    var panelCount = root.querySelector('[data-clc-count]');
    var panelCta = root.querySelector('[data-clc-panel-cta]');
    var panelCtaLabel = root.querySelector('[data-clc-panel-cta-label]');
    var markersWrap = root.querySelector('[data-clc-markers]');
    if (!track || slides.length === 0) return;

    var activeIndex = -1;
    var markers = [];
    var ticking = false;

    function pad(num) {
      return (num < 10 ? '0' : '') + num;
    }

    function stepSize() {
      if (slides.length < 2) return slides[0].offsetWidth;
      return slides[1].offsetLeft - slides[0].offsetLeft;
    }

    function centerOfSlide(slide) {
      return slide.offsetLeft + slide.offsetWidth / 2;
    }

    function depthParams() {
      var styles = getComputedStyle(root);
      return {
        rotation: parseFloat(styles.getPropertyValue('--clc-depth-rotation')) || 24,
        recede: parseFloat(styles.getPropertyValue('--clc-depth-recede')) || 100
      };
    }

    function applyDepth() {
      if (reduceMotion.matches) {
        slides.forEach(function (slide) {
          var card = slide.querySelector('[data-clc-card]');
          if (card) {
            card.style.transform = '';
            card.style.opacity = '';
          }
        });
        return;
      }
      var trackRect = track.getBoundingClientRect();
      var trackCenter = trackRect.left + trackRect.width / 2;
      var step = stepSize() || 1;
      var params = depthParams();

      slides.forEach(function (slide) {
        var card = slide.querySelector('[data-clc-card]');
        if (!card) return;
        var rect = slide.getBoundingClientRect();
        var delta = (rect.left + rect.width / 2 - trackCenter) / step;
        var progress = Math.max(-2.4, Math.min(2.4, delta));
        var abs = Math.abs(progress);

        var rotate = progress * params.rotation * -1;
        var tz = -Math.min(abs, 1.6) * params.recede;
        var scale = Math.max(0.82, 1 - abs * 0.09);
        var opacity = Math.max(0.5, 1 - abs * 0.28);

        var perspective = parseFloat(getComputedStyle(root).getPropertyValue('--clc-perspective')) || 1300;
        card.style.transform = 'perspective(' + perspective + 'px) rotateY(' + rotate.toFixed(2) + 'deg) translateZ(' + tz.toFixed(1) + 'px) scale(' + scale.toFixed(3) + ')';
        card.style.opacity = opacity.toFixed(3);
        slide.style.zIndex = String(100 - Math.round(abs * 10));
      });
    }

    function nearestIndex() {
      var trackRect = track.getBoundingClientRect();
      var trackCenter = trackRect.left + trackRect.width / 2;
      var best = 0;
      var bestDist = Infinity;
      slides.forEach(function (slide, i) {
        var rect = slide.getBoundingClientRect();
        var dist = Math.abs(rect.left + rect.width / 2 - trackCenter);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      return best;
    }

    function updatePanel(index) {
      var slide = slides[index];
      var name = slide.getAttribute('data-name') || '';
      var note = slide.getAttribute('data-note') || '';
      var href = slide.getAttribute('data-href') || '#';

      panelCopy.classList.add('is-switching');
      window.setTimeout(function () {
        panelName.textContent = name;
        panelNote.textContent = note;
        panelCount.textContent = pad(index + 1) + ' / ' + pad(slides.length);
        panelCta.setAttribute('href', href);
        panelCtaLabel.textContent = 'Explore ' + name;
        panelCopy.classList.remove('is-switching');
      }, 130);
    }

    function setActive(index, updateCopy) {
      if (index === activeIndex) return;
      activeIndex = index;
      slides.forEach(function (slide, i) {
        var isActive = i === index;
        slide.setAttribute('data-active', isActive ? 'true' : 'false');
        var card = slide.querySelector('[data-clc-card]');
        if (card) {
          if (isActive) {
            card.removeAttribute('tabindex');
            card.removeAttribute('aria-hidden');
          } else {
            card.setAttribute('tabindex', '-1');
          }
        }
        if (markers[i]) {
          markers[i].setAttribute('aria-current', isActive ? 'true' : 'false');
        }
      });
      if (prevBtn) prevBtn.disabled = index === 0;
      if (nextBtn) nextBtn.disabled = index === slides.length - 1;
      if (updateCopy !== false) updatePanel(index);
    }

    function goTo(index, smooth) {
      var clamped = Math.max(0, Math.min(slides.length - 1, index));
      var left = centerOfSlide(slides[clamped]) - track.clientWidth / 2;
      track.scrollTo({
        left: left,
        behavior: smooth === false || reduceMotion.matches ? 'auto' : 'smooth'
      });
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        applyDepth();
        setActive(nearestIndex());
        ticking = false;
      });
    }

    /* Markers */
    slides.forEach(function (slide, i) {
      var marker = document.createElement('button');
      marker.type = 'button';
      marker.className = 'clc__marker';
      marker.setAttribute('aria-label', 'Go to ' + (slide.getAttribute('data-name') || 'category') + ', category ' + (i + 1) + ' of ' + slides.length);
      marker.setAttribute('aria-current', 'false');
      marker.addEventListener('click', function () {
        goTo(i);
      });
      markersWrap.appendChild(marker);
      markers.push(marker);
    });

    /* Arrow buttons */
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goTo(activeIndex - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goTo(activeIndex + 1);
      });
    }

    /* Keyboard navigation anywhere within the component */
    root.addEventListener('keydown', function (event) {
      if (event.defaultPrevented) return;
      var key = event.key;
      if (key === 'ArrowRight') {
        event.preventDefault();
        goTo(activeIndex + 1);
      } else if (key === 'ArrowLeft') {
        event.preventDefault();
        goTo(activeIndex - 1);
      } else if (key === 'Home') {
        event.preventDefault();
        goTo(0);
      } else if (key === 'End') {
        event.preventDefault();
        goTo(slides.length - 1);
      }
    });

    /* Clicking an off-center card centers it instead of navigating */
    slides.forEach(function (slide, i) {
      var card = slide.querySelector('[data-clc-card]');
      if (!card) return;
      card.addEventListener('click', function (event) {
        if (i !== activeIndex) {
          event.preventDefault();
          goTo(i);
        }
      });
    });

    track.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    reduceMotion.addEventListener('change', requestUpdate);

    /* Initial state */
    track.scrollLeft = 0;
    applyDepth();
    setActive(nearestIndex(), false);
    panelCount.textContent = pad(activeIndex + 1) + ' / ' + pad(slides.length);
    var first = slides[activeIndex];
    panelName.textContent = first.getAttribute('data-name') || '';
    panelNote.textContent = first.getAttribute('data-note') || '';
    panelCta.setAttribute('href', first.getAttribute('data-href') || '#');
    panelCtaLabel.textContent = 'Explore ' + (first.getAttribute('data-name') || '');

    root.dispatchEvent(new CustomEvent('clc:ready', {
      bubbles: true,
      cancelable: true,
      detail: { component: 'immersive-3d-carousel', slides: slides.length }
    }));
  });

  window.clCarouselInitialized = true;
})();
