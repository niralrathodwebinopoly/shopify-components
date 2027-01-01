/* ==========================================================================
   FC-03 — Sticky Scroll Collection
   Native sticky layout with instance-scoped reveal and scene synchronization.
   No dependencies.
   ========================================================================== */

(function () {
  "use strict";

  var instanceCount = 0;

  function productDetail(root, product, trigger) {
    var link = product ? product.querySelector("[data-fc-product-link]") : null;
    var name = product ? product.querySelector("[data-fc-product-name]") : null;
    var price = product ? product.querySelector("[data-fc-product-price]") : null;
    return {
      component: "sticky-scroll-collection",
      instanceId: root.dataset.fcInstanceId || "",
      productId: product ? product.getAttribute("data-product-id") : "",
      productName: name ? name.textContent.trim() : "",
      price: price ? price.getAttribute("value") || price.textContent.trim() : "",
      url: link ? link.href : "",
      trigger: trigger || ""
    };
  }

  function initSticky(root) {
    if (root.dataset.fcStickyInitialized === "true") return;
    root.dataset.fcStickyInitialized = "true";

    instanceCount += 1;
    if (!root.dataset.fcInstanceId) {
      root.dataset.fcInstanceId = "sticky-scroll-collection-" + instanceCount;
    }

    var products = Array.prototype.slice.call(root.querySelectorAll("[data-fc-product]"));
    var scenes = Array.prototype.slice.call(root.querySelectorAll("[data-fc-scene]"));
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function animationsAllowed() {
      return root.getAttribute("data-fc-animations") !== "off" && !reduceMotion.matches;
    }

    function activateScene(sceneName) {
      if (!sceneName) return;
      var changed = false;
      scenes.forEach(function (scene) {
        var active = scene.getAttribute("data-fc-scene") === sceneName;
        if (active && !scene.classList.contains("is-active")) changed = true;
        scene.classList.toggle("is-active", active);
      });
      if (changed) {
        root.dispatchEvent(new CustomEvent("fc:scene-change", {
          bubbles: true,
          detail: {
            component: "sticky-scroll-collection",
            instanceId: root.dataset.fcInstanceId,
            scene: sceneName
          }
        }));
      }
    }

    function showAll() {
      products.forEach(function (product) {
        product.classList.add("is-visible");
      });
    }

    var revealObserver = null;

    function syncRevealMode() {
      if (!("IntersectionObserver" in window)) {
        showAll();
        return;
      }
      if (animationsAllowed()) {
        root.classList.add("fc-sticky--enhanced");
        if (!revealObserver) {
          revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (!entry.isIntersecting) return;
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            });
          }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
        }
        products.forEach(function (product) {
          if (!product.classList.contains("is-visible")) revealObserver.observe(product);
        });
      } else {
        root.classList.remove("fc-sticky--enhanced");
        showAll();
      }
    }

    products.forEach(function (product, index) {
      product.classList.toggle("is-active", index === 0);
    });

    var activeScrollProduct = products[0] || null;
    var syncTicking = false;

    function activateProduct(product) {
      if (!product || product === activeScrollProduct) return;
      activeScrollProduct = product;
      activateScene(product.getAttribute("data-fc-scene-target"));
      products.forEach(function (item) {
        item.classList.toggle("is-active", item === product);
      });
      root.dispatchEvent(new CustomEvent("fc:product-select", {
        bubbles: true,
        detail: productDetail(root, product, "scroll-activate")
      }));
    }

    function syncSceneToReadingLine() {
      syncTicking = false;
      if (!products.length) return;
      var readingLine = window.innerHeight * 0.42;
      var nearest = activeScrollProduct || products[0];
      var nearestDistance = Infinity;
      products.forEach(function (product) {
        var rect = product.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        var distance = Math.abs(rect.top + rect.height / 2 - readingLine);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = product;
        }
      });
      activateProduct(nearest);
    }

    function requestSceneSync() {
      if (syncTicking) return;
      syncTicking = true;
      window.requestAnimationFrame(syncSceneToReadingLine);
    }

    window.addEventListener("scroll", requestSceneSync, { passive: true });
    window.addEventListener("resize", requestSceneSync, { passive: true });
    window.setTimeout(requestSceneSync, 60);

    function activateFromEvent(event) {
      var product = event.target.closest ? event.target.closest("[data-fc-product]") : null;
      if (product && root.contains(product)) activateProduct(product);
    }

    root.addEventListener("focusin", activateFromEvent);
    root.addEventListener("mouseover", activateFromEvent);

    syncRevealMode();

    if (typeof reduceMotion.addEventListener === "function") {
      reduceMotion.addEventListener("change", syncRevealMode);
    }

    var attributeObserver = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        if (mutation.attributeName !== "data-fc-animations") return;
        syncRevealMode();
      });
    });
    attributeObserver.observe(root, { attributes: true, attributeFilter: ["data-fc-animations"] });

    root.addEventListener("click", function (event) {
      var link = event.target.closest("a[data-fc-product-cta]");
      if (!link || !root.contains(link)) return;
      var product = link.closest("[data-fc-product]");
      var detail = productDetail(root, product, "product-cta");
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
        component: "sticky-scroll-collection",
        instanceId: root.dataset.fcInstanceId,
        productCount: products.length
      }
    }));
  }

  function initAll() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-fc-sticky]"), initSticky);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll, { once: true });
  } else {
    initAll();
  }
})();
