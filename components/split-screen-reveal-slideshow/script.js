/* ==========================================================================
   COMPONENT 02 — Split-Screen Reveal Slideshow
   Self-contained vanilla JS. Multi-instance safe. No dependencies.
   ========================================================================== */

(function () {
  "use strict";

  var instances = document.querySelectorAll("[data-hs-split]");
  if (!instances.length) return;

  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  Array.prototype.forEach.call(instances, function (root) {
    if (root.__hsSplitInit) return;
    root.__hsSplitInit = true;

    var panes = Array.prototype.slice.call(root.querySelectorAll("[data-hs-split-slide]"));
    var plates = Array.prototype.slice.call(root.querySelectorAll("[data-hs-split-plate]"));
    var prevBtn = root.querySelector("[data-hs-split-prev]");
    var nextBtn = root.querySelector("[data-hs-split-next]");
    var digits = Array.prototype.slice.call(root.querySelectorAll("[data-hs-split-goto]"));
    var rotator = root.querySelector("[data-hs-split-rotator]");
    var nav = root.querySelector(".hs-split__nav");
    var live = root.querySelector("[data-hs-split-live]");
    if (panes.length < 2) return;

    var autoplayDelay = parseFloat(getComputedStyle(root).getPropertyValue("--slide-autoplay-delay")) * 1000 || 6000;
    var autoplayAllowed = root.getAttribute("data-autoplay") !== "disabled";

    var index = 0;
    var timer = null;
    var playing = false;

    panes.forEach(function (pane) { pane.removeAttribute("hidden"); });

    function label(i) {
      var heading = panes[i].querySelector(".hs-split__heading");
      if (!heading) return "slide " + (i + 1);
      return (heading.innerText || heading.textContent).trim().replace(/\s+/g, " ");
    }

    function syncInteractiveContent() {
      panes.forEach(function (pane, i) {
        var active = i === index;
        Array.prototype.forEach.call(pane.querySelectorAll("a[href]"), function (link) {
          if (active) link.removeAttribute("tabindex");
          else link.setAttribute("tabindex", "-1");
        });
      });
    }

    function syncNavPalette() {
      /* the nav floats over the pane stack — inherit the active pane's ink */
      if (!nav) return;
      var ink = panes[index].style.getPropertyValue("--panel-ink");
      if (ink) nav.style.setProperty("--nav-ink", ink.trim());
    }

    function show(next) {
      if (next === index) return;
      index = (next + panes.length) % panes.length;

      panes.forEach(function (pane, i) {
        pane.classList.toggle("is-active", i === index);
      });
      plates.forEach(function (plate, i) {
        plate.classList.toggle("is-active", i === index);
      });
      digits.forEach(function (digit, i) {
        var on = i === index;
        digit.classList.toggle("is-active", on);
        digit.setAttribute("aria-selected", on ? "true" : "false");
      });

      syncInteractiveContent();
      syncNavPalette();

      if (live) {
        live.textContent = "Slide " + (index + 1) + " of " + panes.length + ": " + label(index);
      }

      if (playing) schedule();
    }

    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(function () { show(index + 1); }, autoplayDelay);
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

    root.addEventListener("focusin", function () { clearTimeout(timer); });
    root.addEventListener("focusout", function (e) {
      if (playing && !root.contains(e.relatedTarget)) schedule();
    });

    if (prevBtn) prevBtn.addEventListener("click", function () { show(index - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { show(index + 1); });

    digits.forEach(function (digit) {
      digit.addEventListener("click", function () {
        show(parseInt(digit.getAttribute("data-hs-split-goto"), 10));
      });
    });

    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
      else if (e.key === "Home") { e.preventDefault(); show(0); }
      else if (e.key === "End") { e.preventDefault(); show(panes.length - 1); }
    });

    /* touch swipe */
    var startX = null, startY = null, tracking = false;
    root.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      startX = e.clientX; startY = e.clientY; tracking = true;
    });
    root.addEventListener("pointerup", function (e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        show(dx < 0 ? index + 1 : index - 1);
      }
    });
    root.addEventListener("pointercancel", function () { tracking = false; });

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
    syncNavPalette();
  });
})();
