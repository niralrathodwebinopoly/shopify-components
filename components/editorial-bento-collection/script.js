/* ==========================================================================
   FC-01 — Editorial Bento Collection
   Instance-scoped progressive enhancement. No dependencies.
   ========================================================================== */

(function () {
  "use strict";

  var instanceCount = 0;

  function productDetail(root, product) {
    var link = product ? product.querySelector("[data-fc-product-link]") : null;
    var name = product ? product.querySelector("[data-fc-product-name]") : null;
    var price = product ? product.querySelector("[data-fc-product-price]") : null;
    return {
      component: "editorial-bento",
      instanceId: root.dataset.fcInstanceId || "",
      productId: product ? product.getAttribute("data-product-id") : "",
      productName: name ? name.textContent.trim() : "",
      price: price ? price.getAttribute("value") || price.textContent.trim() : "",
      url: link ? link.href : ""
    };
  }

  function initBento(root) {
    if (root.dataset.fcBentoInitialized === "true") return;
    root.dataset.fcBentoInitialized = "true";

    instanceCount += 1;
    if (!root.dataset.fcInstanceId) {
      root.dataset.fcInstanceId = "editorial-bento-" + instanceCount;
    }

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var revealItems = Array.prototype.slice.call(root.querySelectorAll(".fc-bento__reveal"));

    revealItems.forEach(function (item, index) {
      item.style.setProperty("--fc-reveal-order", String(Math.min(index, 6)));
    });

    function showAll() {
      revealItems.forEach(function (item) {
        item.classList.add("is-visible");
      });
    }

    var revealObserver = null;

    function animationsAllowed() {
      return root.getAttribute("data-fc-animations") !== "off" && !reduceMotion.matches;
    }

    function syncRevealMode() {
      if (animationsAllowed() && "IntersectionObserver" in window) {
        root.classList.add("fc-bento--enhanced");
        if (!revealObserver) {
          revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (!entry.isIntersecting) return;
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            });
          }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
        }
        revealItems.forEach(function (item) {
          if (!item.classList.contains("is-visible")) revealObserver.observe(item);
        });
      } else {
        root.classList.remove("fc-bento--enhanced");
        showAll();
      }
    }

    syncRevealMode();

    if (typeof reduceMotion.addEventListener === "function") {
      reduceMotion.addEventListener("change", syncRevealMode);
    }

    var animationObserver = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        if (mutation.attributeName === "data-fc-animations") syncRevealMode();
      });
    });
    animationObserver.observe(root, { attributes: true, attributeFilter: ["data-fc-animations"] });

    var lastSelectedProduct = null;
    function emitProductSelect(product, trigger) {
      if (!product || product === lastSelectedProduct) return;
      lastSelectedProduct = product;
      root.dispatchEvent(new CustomEvent("fc:product-select", {
        bubbles: true,
        detail: Object.assign(productDetail(root, product), { trigger: trigger })
      }));
    }

    root.addEventListener("focusin", function (event) {
      var product = event.target.closest("[data-fc-product]");
      if (product && root.contains(product)) emitProductSelect(product, "focus");
    });

    root.addEventListener("pointerover", function (event) {
      var product = event.target.closest("[data-fc-product]");
      if (product && root.contains(product)) emitProductSelect(product, "pointer");
    });

    root.addEventListener("click", function (event) {
      var link = event.target.closest("a[data-fc-product-cta]");
      if (!link || !root.contains(link)) return;
      var product = link.closest("[data-fc-product]");
      var detail = productDetail(root, product);
      detail.trigger = "product-cta";
      var customEvent = new CustomEvent("fc:product-cta", {
        bubbles: true,
        cancelable: true,
        detail: detail
      });
      var allowed = root.dispatchEvent(customEvent);
      if (!allowed) {
        event.preventDefault();
      }
    });

    root.dispatchEvent(new CustomEvent("fc:component-ready", {
      bubbles: true,
      detail: {
        component: "editorial-bento",
        instanceId: root.dataset.fcInstanceId
      }
    }));
  }

  function initAll() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-fc-bento]"), initBento);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll, { once: true });
  } else {
    initAll();
  }
})();
