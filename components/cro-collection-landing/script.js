/* ==========================================================================
   CRO Collection Landing — vanilla JS enhancements
   - Scroll-reveal fallback for browsers without CSS scroll-driven animations
   - Touch-friendly button ripple
   - Email capture demo handling
   Multi-instance safe. Everything degrades gracefully without JS.
   ========================================================================== */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function init(root) {
    if (!root || root.dataset.hcCroInit === "1") return;
    root.dataset.hcCroInit = "1";

    /* ---------- Scroll reveals ----------
       Native CSS scroll-driven animations handle supported browsers with no
       JS at all. Here we only provide the IntersectionObserver fallback. */
    var nativeSupport =
      window.CSS &&
      CSS.supports("(animation-timeline: view()) and (animation-range: entry)");

    if (!nativeSupport && "IntersectionObserver" in window) {
      if (!reducedMotion.matches) {
        root.classList.add("hc-cro-io");
      }
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("hc-cro-is-in");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
      );
      root.querySelectorAll("[data-hc-cro-reveal]").forEach(function (el) {
        revealObserver.observe(el);
      });
      // If the user enables reduced motion later, reveal everything immediately.
      reducedMotion.addEventListener("change", function () {
        if (reducedMotion.matches) {
          root.classList.remove("hc-cro-io");
          root.querySelectorAll("[data-hc-cro-reveal]").forEach(function (el) {
            el.classList.add("hc-cro-is-in");
          });
        }
      });
    }

    /* ---------- Button ripple (pointer-driven — mouse + touch + pen) ---------- */
    root.addEventListener("pointerdown", function (event) {
      if (reducedMotion.matches) return;
      var btn = event.target.closest("[data-hc-cro-ripple]");
      if (!btn || !root.contains(btn)) return;

      var rect = btn.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      var ripple = document.createElement("span");
      ripple.className = "hc-cro-ripple";
      ripple.style.width = ripple.style.height = size + "px";
      ripple.style.left = event.clientX - rect.left - size / 2 + "px";
      ripple.style.top = event.clientY - rect.top - size / 2 + "px";
      btn.appendChild(ripple);
      ripple.addEventListener("animationend", function () {
        ripple.remove();
      });
      // Safety net if animationend never fires (e.g. motion disabled mid-flight).
      setTimeout(function () {
        if (ripple.parentNode) ripple.remove();
      }, 900);
    });

    /* ---------- Email capture (demo — wire to your backend/ESP) ---------- */
    var form = root.querySelector(".hc-cro-final__form");
    if (form) {
      var input = form.querySelector(".hc-cro-final__input");
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var value = (input.value || "").trim();
        var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
        if (!valid) {
          input.classList.add("hc-cro-final__input--error");
          input.focus();
          input.setAttribute("aria-invalid", "true");
          return;
        }
        input.classList.remove("hc-cro-final__input--error");
        input.removeAttribute("aria-invalid");

        var success = document.createElement("p");
        success.className = "hc-cro-final__success";
        success.setAttribute("role", "status");
        success.innerHTML =
          '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">' +
          '<path d="m2.5 8.5 3.4 3.4L13.5 4.5" fill="none" stroke="currentColor" ' +
          'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          "<span>You’re in — check your inbox for the welcome code.</span>";
        form.replaceWith(success);
        // TODO: send `value` to your email service / Shopify customer endpoint here.
      });
      input.addEventListener("input", function () {
        input.classList.remove("hc-cro-final__input--error");
        input.removeAttribute("aria-invalid");
      });
    }
  }

  function initAll() {
    document.querySelectorAll(".hc-cro").forEach(init);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
