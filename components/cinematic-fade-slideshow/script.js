/* ==========================================================================
   COMPONENT 01 — Cinematic Fade Slideshow
   Self-contained vanilla JS. Multi-instance safe. No dependencies.
   W3C carousel pattern: rotation control, keyboard model, focus safety,
   live announcements. Autoplay is OFF by default.
   ========================================================================== */

(function () {
  "use strict";

  var instances = document.querySelectorAll("[data-hs-fade]");
  if (!instances.length) return;

  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  Array.prototype.forEach.call(instances, function (root) {
    if (root.__hsFadeInit) return;
    root.__hsFadeInit = true;

    var slides = Array.prototype.slice.call(root.querySelectorAll("[data-hs-fade-slide]"));
    var prevBtn = root.querySelector("[data-hs-fade-prev]");
    var nextBtn = root.querySelector("[data-hs-fade-next]");
    var segments = Array.prototype.slice.call(root.querySelectorAll("[data-hs-fade-goto]"));
    var rotator = root.querySelector("[data-hs-fade-rotator]");
    var live = root.querySelector("[data-hs-fade-live]");
    if (slides.length < 2) return;

    /* ---- config ---- */
    var autoplayDelay = parseFloat(getComputedStyle(root).getPropertyValue("--slide-autoplay-delay")) * 1000 || 6000;
    var autoplayAllowed = root.getAttribute("data-autoplay") !== "disabled"; // opt-in via data-autoplay="on"

    var index = 0;
    var timer = null;
    var playing = false;

    /* ---- initial state: un-hide slides so CSS visibility can transition ---- */
    slides.forEach(function (slide) {
      slide.removeAttribute("hidden");
    });

    function label(i) {
      var heading = slides[i].querySelector(".hs-fade__heading");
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

    function show(next, userInitiated) {
      if (next === index) return;
      var prevIndex = index;
      index = (next + slides.length) % slides.length;

      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === index);
      });
      segments.forEach(function (seg, i) {
        var on = i === index;
        seg.classList.toggle("is-active", on);
        seg.setAttribute("aria-selected", on ? "true" : "false");
      });
      syncInteractiveContent();

      if (live) {
        live.textContent = "Slide " + (index + 1) + " of " + slides.length + ": " + label(index);
      }

      /* restart the rotation countdown so the new slide gets its full time */
      if (playing) schedule();

      /* keep the Ken Burns restart crisp: force reflow on the new image */
      var img = slides[index].querySelector(".hs-fade__img");
      if (img && !REDUCED) {
        img.style.animation = "none";
        void img.offsetWidth;
        img.style.animation = "";
      }
    }

    /* ---- autoplay (opt-in) ---- */
    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(function () {
        show(index + 1);
      }, autoplayDelay);
    }

    function play() {
      if (playing || !autoplayAllowed || REDUCED) return;
      playing = true;
      root.setAttribute("data-autoplay", "running");
      if (rotator) {
        rotator.setAttribute("aria-pressed", "true");
        rotator.setAttribute("aria-label", "Pause autoplay");
      }
      schedule();
    }

    function pause() {
      if (!playing) return;
      playing = false;
      root.setAttribute("data-autoplay", "paused");
      if (rotator) {
        rotator.setAttribute("aria-pressed", "false");
        rotator.setAttribute("aria-label", "Start autoplay");
      }
      clearTimeout(timer);
    }

    /* rotator toggle — the W3C-required rotation control */
    if (rotator) {
      if (!autoplayAllowed) rotator.hidden = true;
      rotator.addEventListener("click", function () {
        if (playing) pause(); else play();
      });
    }

    /* autoplay requested via attribute (off by default otherwise) */
    if (root.getAttribute("data-autoplay") === "on" && !REDUCED) {
      play();
    }

    /* ---- pause during interaction (WCAG 2.2.2 spirit) ---- */
    root.addEventListener("pointerenter", function () { if (playing) schedule(); });
    root.addEventListener("focusin", function () { clearTimeout(timer); });
    root.addEventListener("focusout", function (e) {
      if (playing && !root.contains(e.relatedTarget)) schedule();
    });

    /* ---- arrows ---- */
    if (prevBtn) prevBtn.addEventListener("click", function () { show(index - 1, true); });
    if (nextBtn) nextBtn.addEventListener("click", function () { show(index + 1, true); });

    /* ---- segments ---- */
    segments.forEach(function (seg) {
      seg.addEventListener("click", function () {
        show(parseInt(seg.getAttribute("data-hs-fade-goto"), 10), true);
      });
    });

    /* ---- keyboard: arrows anywhere inside the component ---- */
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        show(index - 1, true);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        show(index + 1, true);
      } else if (e.key === "Home") {
        e.preventDefault();
        show(0, true);
      } else if (e.key === "End") {
        e.preventDefault();
        show(slides.length - 1, true);
      }
    });

    /* ---- touch swipe (pointer events — covers mouse drag too) ---- */
    var startX = null;
    var startY = null;
    var tracking = false;

    root.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      startX = e.clientX;
      startY = e.clientY;
      tracking = true;
    });

    root.addEventListener("pointerup", function (e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        show(dx < 0 ? index + 1 : index - 1, true);
      }
    });

    root.addEventListener("pointercancel", function () { tracking = false; });

    /* ---- pause when offscreen / tab hidden (performance + courtesy) ---- */
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            clearTimeout(timer);
          } else if (playing) {
            schedule();
          }
        });
      }, { threshold: 0.15 }).observe(root);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        clearTimeout(timer);
      } else if (playing) {
        schedule();
      }
    });

    syncInteractiveContent();
  });
})();
