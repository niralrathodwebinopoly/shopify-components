/* ==========================================================================
   COMPONENT 03 — Horizontal Peek Slideshow
   Self-contained vanilla JS. Multi-instance safe. No dependencies.
   Native scroll-snap does the heavy lifting; JS syncs active state,
   controls and autoplay.
   ========================================================================== */

(function () {
  "use strict";

  var instances = document.querySelectorAll("[data-hs-peek]");
  if (!instances.length) return;

  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  Array.prototype.forEach.call(instances, function (root) {
    if (root.__hsPeekInit) return;
    root.__hsPeekInit = true;

    var track = root.querySelector("[data-hs-peek-track]");
    var slides = Array.prototype.slice.call(track.querySelectorAll("[data-hs-peek-slide]"));
    var prevBtn = root.querySelector("[data-hs-peek-prev]");
    var nextBtn = root.querySelector("[data-hs-peek-next]");
    var dots = Array.prototype.slice.call(root.querySelectorAll("[data-hs-peek-goto]"));
    var rotator = root.querySelector("[data-hs-peek-rotator]");
    var live = root.querySelector("[data-hs-peek-live]");
    if (slides.length < 2) return;

    var autoplayDelay = parseFloat(getComputedStyle(root).getPropertyValue("--slide-autoplay-delay")) * 1000 || 5500;
    var autoplayAllowed = root.getAttribute("data-autoplay") !== "disabled";

    var index = 0;
    var timer = null;
    var playing = false;
    var scrollSyncPending = false;

    function label(i) {
      var heading = slides[i].querySelector(".hs-peek__heading");
      return heading ? heading.textContent.trim() : "slide " + (i + 1);
    }

    function syncInteractiveContent() {
      slides.forEach(function (slide, i) {
        var active = i === index;
        Array.prototype.forEach.call(slide.querySelectorAll("a[href]"), function (link) {
          if (active) link.removeAttribute("tabindex");
          else link.setAttribute("tabindex", "-1");
        });
      });
    }

    /* ---- active-state sync (visual + aria) — no scrolling side effects ---- */
    function paint(i) {
      if (i === index) return;
      index = i;
      slides.forEach(function (slide, k) {
        slide.classList.toggle("is-active", k === i);
      });
      dots.forEach(function (dot, k) {
        var on = k === i;
        dot.classList.toggle("is-active", on);
        dot.setAttribute("aria-selected", on ? "true" : "false");
      });
      syncInteractiveContent();
      if (live) {
        live.textContent = "Slide " + (i + 1) + " of " + slides.length + ": " + label(i);
      }
    }

    /* ---- scroll to a slide, centered ---- */
    function goTo(i, smooth) {
      i = (i + slides.length) % slides.length;
      var slide = slides[i];
      var target = slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2;
      track.scrollTo({
        left: target,
        behavior: smooth === false || REDUCED ? "auto" : "smooth"
      });
      /* paint immediately for instant feedback; scroll listener keeps it honest */
      paint(i);
      if (playing) schedule();
    }

    /* ---- derive active index from scroll position (native swipe/scroll) ---- */
    function nearestIndex() {
      var center = track.scrollLeft + track.clientWidth / 2;
      var best = 0;
      var bestDist = Infinity;
      slides.forEach(function (slide, k) {
        var mid = slide.offsetLeft + slide.clientWidth / 2;
        var dist = Math.abs(mid - center);
        if (dist < bestDist) { bestDist = dist; best = k; }
      });
      return best;
    }

    track.addEventListener("scroll", function () {
      if (scrollSyncPending) return;
      scrollSyncPending = true;
      window.requestAnimationFrame(function () {
        scrollSyncPending = false;
        paint(nearestIndex());
      });
    }, { passive: true });

    /* ---- autoplay (opt-in) ---- */
    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(function () { goTo(index + 1); }, autoplayDelay);
    }

    function play() {
      if (playing || !autoplayAllowed || REDUCED) return;
      playing = true;
      if (rotator) {
        rotator.setAttribute("aria-pressed", "true");
        rotator.setAttribute("aria-label", "Pause autoplay");
      }
      schedule();
    }

    function pause() {
      if (!playing) return;
      playing = false;
      if (rotator) {
        rotator.setAttribute("aria-pressed", "false");
        rotator.setAttribute("aria-label", "Start autoplay");
      }
      clearTimeout(timer);
    }

    if (rotator) {
      if (!autoplayAllowed) rotator.hidden = true;
      rotator.addEventListener("click", function () {
        if (playing) pause(); else play();
      });
    }

    if (root.getAttribute("data-autoplay") === "on" && !REDUCED) play();

    /* user interaction pauses the countdown — restarts after idle */
    track.addEventListener("pointerdown", function () { clearTimeout(timer); }, { passive: true });
    track.addEventListener("pointerup", function () { if (playing) schedule(); }, { passive: true });
    root.addEventListener("focusin", function () { clearTimeout(timer); });
    root.addEventListener("focusout", function (e) {
      if (playing && !root.contains(e.relatedTarget)) schedule();
    });

    /* ---- controls ---- */
    if (prevBtn) prevBtn.addEventListener("click", function () { goTo(index - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { goTo(index + 1); });

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        goTo(parseInt(dot.getAttribute("data-hs-peek-goto"), 10));
      });
    });

    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); goTo(index - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); goTo(index + 1); }
      else if (e.key === "Home") { e.preventDefault(); goTo(0); }
      else if (e.key === "End") { e.preventDefault(); goTo(slides.length - 1); }
    });

    /* ---- offscreen / hidden-tab courtesy ---- */
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) clearTimeout(timer);
          else if (playing) schedule();
        });
      }, { threshold: 0.15 }).observe(root);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) clearTimeout(timer);
      else if (playing) schedule();
    });

    syncInteractiveContent();

    /* center the first slide on load (scroll-snap padding handles it, but
       browsers restoring scroll can land mid-track) */
    window.requestAnimationFrame(function () {
      if (track.scrollLeft < 2) {
        var slide = slides[0];
        track.scrollLeft = slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2;
      }
      paint(nearestIndex());
    });
  });
})();
