/* ==========================================================================
   COMPONENT 04 — Multi-Panel Interactive Slideshow
   Self-contained vanilla JS. Multi-instance safe. No dependencies.
   Accordion activation, keyboard model, swipe support, live announcements
   and optional autoplay (off by default).
   ========================================================================== */

(function () {
  "use strict";

  var instances = document.querySelectorAll("[data-hs-panelshow]");
  if (!instances.length) return;

  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  Array.prototype.forEach.call(instances, function (root) {
    if (root.__hsPanelshowInit) return;
    root.__hsPanelshowInit = true;

    var slides = Array.prototype.slice.call(root.querySelectorAll("[data-hs-panelshow-slide]"));
    var prevBtn = root.querySelector("[data-hs-panelshow-prev]");
    var nextBtn = root.querySelector("[data-hs-panelshow-next]");
    var gotoButtons = Array.prototype.slice.call(root.querySelectorAll("[data-hs-panelshow-goto]"));
    var dots = Array.prototype.slice.call(root.querySelectorAll(".hs-panelshow__dot[data-hs-panelshow-goto]"));
    var rotator = root.querySelector("[data-hs-panelshow-rotator]");
    var live = root.querySelector("[data-hs-panelshow-live]");
    if (slides.length < 2) return;

    var autoplayDelay = parseFloat(getComputedStyle(root).getPropertyValue("--slide-autoplay-delay")) * 1000 || 6000;
    var autoplayAllowed = root.getAttribute("data-autoplay") !== "disabled";

    var index = 0;
    var timer = null;
    var playing = false;

    slides.forEach(function (slide) {
      slide.removeAttribute("hidden");
    });

    function label(i) {
      var heading = slides[i].querySelector(".hs-panelshow__heading");
      return heading ? heading.textContent.trim().replace(/\s+/g, " ") : "slide " + (i + 1);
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

    function paint(announce) {
      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === index);
      });
      gotoButtons.forEach(function (btn) {
        var on = parseInt(btn.getAttribute("data-hs-panelshow-goto"), 10) === index;
        if (btn.classList.contains("hs-panelshow__dot")) {
          btn.classList.toggle("is-active", on);
          btn.setAttribute("aria-selected", on ? "true" : "false");
        } else {
          btn.setAttribute("aria-current", on ? "true" : "false");
        }
      });
      syncInteractiveContent();
      if (live && announce) {
        live.textContent = "Slide " + (index + 1) + " of " + slides.length + ": " + label(index);
      }
    }

    function show(next) {
      var normalized = (next + slides.length) % slides.length;
      if (normalized === index) return;
      index = normalized;
      paint(true);
      if (playing) schedule();
    }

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

    if (rotator) {
      if (!autoplayAllowed) rotator.hidden = true;
      rotator.addEventListener("click", function () {
        if (playing) pause(); else play();
      });
    }

    if (root.getAttribute("data-autoplay") === "on" && !REDUCED) {
      play();
    }

    root.addEventListener("focusin", function () { clearTimeout(timer); });
    root.addEventListener("focusout", function (e) {
      if (playing && !root.contains(e.relatedTarget)) schedule();
    });

    if (prevBtn) prevBtn.addEventListener("click", function () { show(index - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { show(index + 1); });

    gotoButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        show(parseInt(btn.getAttribute("data-hs-panelshow-goto"), 10));
      });
    });

    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        show(index - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        show(index + 1);
      } else if (e.key === "Home") {
        e.preventDefault();
        show(0);
      } else if (e.key === "End") {
        e.preventDefault();
        show(slides.length - 1);
      }
    });

    /* touch swipe — horizontal on desktop, vertical accordion swipe on mobile */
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
      var vertical = window.matchMedia("(max-width: 767px)").matches;
      if (vertical) {
        if (Math.abs(dy) > 48 && Math.abs(dy) > Math.abs(dx) * 1.5) {
          show(dy < 0 ? index + 1 : index - 1);
        }
      } else if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        show(dx < 0 ? index + 1 : index - 1);
      }
    });

    root.addEventListener("pointercancel", function () { tracking = false; });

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

    paint();
  });
})();
