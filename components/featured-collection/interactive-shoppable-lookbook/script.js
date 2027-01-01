/* ==========================================================================
   FC-04 — Interactive Shoppable Lookbook
   Link-first hotspots with instance-scoped panel enhancement.
   No dependencies.
   ========================================================================== */

(function () {
  "use strict";

  var instanceCount = 0;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function createElement(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (typeof text === "string") element.textContent = text;
    return element;
  }

  function productDetail(root, product, trigger) {
    var link = product ? product.querySelector("[data-fc-product-link]") : null;
    var name = product ? product.querySelector("[data-fc-product-name]") : null;
    var price = product ? product.querySelector("[data-fc-product-price]") : null;
    return {
      component: "shoppable-lookbook",
      instanceId: root.dataset.fcInstanceId || "",
      productId: product ? product.getAttribute("data-product-id") : "",
      productName: name ? name.textContent.trim() : "",
      price: price ? price.getAttribute("value") || price.textContent.trim() : "",
      url: link ? link.href : "",
      trigger: trigger || ""
    };
  }

  function initLookbook(root) {
    if (root.dataset.fcLookbookInitialized === "true") return;
    root.dataset.fcLookbookInitialized = "true";

    instanceCount += 1;
    if (!root.dataset.fcInstanceId) {
      root.dataset.fcInstanceId = "shoppable-lookbook-" + instanceCount;
    }

    var scene = root.querySelector("[data-fc-scene]");
    var panel = root.querySelector("[data-fc-panel]");
    var panelContent = root.querySelector("[data-fc-panel-content]");
    var closeButton = root.querySelector("[data-fc-panel-close]");
    var products = Array.prototype.slice.call(root.querySelectorAll("[data-fc-product]"));
    var hotspots = Array.prototype.slice.call(root.querySelectorAll("[data-fc-hotspot]"));
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var activeProductId = "";
    var lastTrigger = null;

    if (!scene || !panel || !panelContent || products.length === 0 || hotspots.length === 0) return;

    root.classList.add("fc-lookbook--enhanced");

    if (!panel.id) {
      panel.id = root.dataset.fcInstanceId + "-panel";
    }

    hotspots.forEach(function (hotspot) {
      hotspot.setAttribute("aria-controls", panel.id);
      hotspot.setAttribute("aria-expanded", "false");
    });

    function productById(productId) {
      return products.find(function (product) {
        return product.getAttribute("data-product-id") === productId;
      }) || null;
    }

    function hotspotById(productId) {
      return hotspots.find(function (hotspot) {
        return hotspot.getAttribute("data-product-id") === productId;
      }) || null;
    }

    function scrollBehavior() {
      return root.getAttribute("data-fc-animations") !== "off" && !reduceMotion.matches ? "smooth" : "auto";
    }

    function setHighlighted(productId, highlighted) {
      var product = productById(productId);
      var hotspot = hotspotById(productId);
      if (product) product.classList.toggle("is-highlighted", highlighted);
      if (hotspot) hotspot.classList.toggle("is-highlighted", highlighted);
    }

    function syncActive(productId) {
      products.forEach(function (product) {
        product.classList.toggle("is-active", product.getAttribute("data-product-id") === productId);
      });
      hotspots.forEach(function (hotspot) {
        var active = hotspot.getAttribute("data-product-id") === productId;
        hotspot.classList.toggle("is-active", active);
        hotspot.setAttribute("aria-expanded", active ? "true" : "false");
      });
    }

    function isInlinePanel() {
      return window.matchMedia("(max-width: 899px)").matches;
    }

    function positionPanel(hotspot) {
      if (!hotspot || isInlinePanel()) {
        panel.style.removeProperty("left");
        panel.style.removeProperty("top");
        return;
      }

      var sceneWidth = scene.clientWidth;
      var sceneHeight = scene.clientHeight;
      var xText = hotspot.style.getPropertyValue("--fc-hotspot-x") || "50%";
      var yText = hotspot.style.getPropertyValue("--fc-hotspot-y") || "50%";
      var x = sceneWidth * (parseFloat(xText) / 100);
      var y = sceneHeight * (parseFloat(yText) / 100);
      var panelWidth = panel.offsetWidth;
      var panelHeight = panel.offsetHeight;
      var gutter = 12;
      var gap = 22;
      var left = x + gap;

      if (left + panelWidth > sceneWidth - gutter) {
        left = x - panelWidth - gap;
      }
      left = clamp(left, gutter, Math.max(gutter, sceneWidth - panelWidth - gutter));

      var top = y - (panelHeight / 2);
      top = clamp(top, gutter, Math.max(gutter, sceneHeight - panelHeight - gutter));

      panel.style.left = left + "px";
      panel.style.top = top + "px";
    }

    function buildPanel(product) {
      panelContent.textContent = "";

      var sourceImage = product.querySelector("[data-fc-product-image]");
      var image = document.createElement("img");
      image.src = sourceImage ? sourceImage.getAttribute("src") : "";
      image.width = 480;
      image.height = 480;
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      panelContent.appendChild(image);

      var copy = createElement("div", "fc-lookbook__panel-copy");
      var index = product.querySelector(".fc-lookbook__product-number");
      var name = product.querySelector("[data-fc-product-name]");
      var description = product.querySelector("[data-fc-product-description]");
      var price = product.querySelector("[data-fc-product-price]");
      var compare = product.querySelector("[data-fc-product-compare]");
      var badge = product.querySelector("[data-fc-product-badge]");
      var link = product.querySelector("[data-fc-product-link]");

      copy.appendChild(createElement("span", "fc-lookbook__panel-kicker", index ? "Piece " + index.textContent.trim() : "Lookbook piece"));
      copy.appendChild(createElement("h3", "fc-lookbook__panel-title", name ? name.textContent.trim() : "Product"));
      if (description && description.textContent.trim()) {
        copy.appendChild(createElement("p", "fc-lookbook__panel-description", description.textContent.trim()));
      }

      var priceRow = createElement("div", "fc-lookbook__panel-price-row");
      if (price) {
        var priceNode = createElement("strong", "", price.textContent.trim());
        priceRow.appendChild(priceNode);
      }
      if (compare) {
        var compareNode = createElement("del", "", compare.textContent.trim());
        priceRow.appendChild(compareNode);
      }
      if (badge) {
        var badgeNode = createElement("span", "fc-lookbook__badge", badge.textContent.trim());
        priceRow.appendChild(badgeNode);
      }
      copy.appendChild(priceRow);

      var cta = createElement("a", "fc-lookbook__panel-cta", "View product");
      cta.href = link ? link.getAttribute("href") : "#";
      cta.setAttribute("data-fc-panel-cta", "");
      cta.setAttribute("data-product-id", product.getAttribute("data-product-id") || "");
      copy.appendChild(cta);

      panelContent.appendChild(copy);
    }

    function openPanel(product, trigger) {
      if (!product) return;
      activeProductId = product.getAttribute("data-product-id") || "";
      lastTrigger = trigger || null;
      buildPanel(product);
      syncActive(activeProductId);
      panel.hidden = false;

      window.requestAnimationFrame(function () {
        positionPanel(hotspotById(activeProductId));
        panel.focus({ preventScroll: true });
      });

      root.dispatchEvent(new CustomEvent("fc:lookbook-hotspot-change", {
        bubbles: true,
        detail: productDetail(root, product, trigger && trigger.hasAttribute("data-fc-locate") ? "locate-control" : "hotspot")
      }));
    }

    function closePanel(returnFocus) {
      if (panel.hidden) return;
      panel.hidden = true;
      activeProductId = "";
      syncActive("");
      root.dispatchEvent(new CustomEvent("fc:lookbook-hotspot-change", {
        bubbles: true,
        detail: {
          component: "shoppable-lookbook",
          instanceId: root.dataset.fcInstanceId,
          productId: "",
          trigger: "close"
        }
      }));
      if (returnFocus !== false && lastTrigger && document.contains(lastTrigger)) {
        lastTrigger.focus({ preventScroll: true });
      }
    }

    hotspots.forEach(function (hotspot) {
      hotspot.addEventListener("click", function (event) {
        var productId = hotspot.getAttribute("data-product-id");
        var product = productById(productId);
        if (!product) return;
        event.preventDefault();
        if (activeProductId === productId && !panel.hidden) {
          closePanel(true);
        } else {
          openPanel(product, hotspot);
        }
      });

      hotspot.addEventListener("mouseenter", function () {
        setHighlighted(hotspot.getAttribute("data-product-id"), true);
      });
      hotspot.addEventListener("mouseleave", function () {
        setHighlighted(hotspot.getAttribute("data-product-id"), false);
      });
      hotspot.addEventListener("focus", function () {
        setHighlighted(hotspot.getAttribute("data-product-id"), true);
      });
      hotspot.addEventListener("blur", function () {
        setHighlighted(hotspot.getAttribute("data-product-id"), false);
      });
    });

    products.forEach(function (product) {
      var productId = product.getAttribute("data-product-id");
      var locate = product.querySelector("[data-fc-locate]");

      product.addEventListener("mouseenter", function () {
        setHighlighted(productId, true);
      });
      product.addEventListener("mouseleave", function () {
        setHighlighted(productId, false);
      });
      product.addEventListener("focusin", function () {
        setHighlighted(productId, true);
      });
      product.addEventListener("focusout", function (event) {
        if (!product.contains(event.relatedTarget)) {
          setHighlighted(productId, false);
        }
      });

      if (locate) {
        locate.addEventListener("click", function () {
          openPanel(product, locate);
          scene.scrollIntoView({ block: "nearest", inline: "nearest", behavior: scrollBehavior() });
        });
      }
    });

    if (closeButton) {
      closeButton.addEventListener("click", function () {
        closePanel(true);
      });
    }

    root.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !panel.hidden) {
        event.preventDefault();
        closePanel(true);
      }
    });

    root.addEventListener("click", function (event) {
      var panelCta = event.target.closest("a[data-fc-panel-cta]");
      var link = panelCta || event.target.closest("a[data-fc-product-cta]");
      if (!link || !root.contains(link)) return;

      var product = null;
      if (panelCta) {
        product = productById(panelCta.getAttribute("data-product-id"));
      } else {
        product = link.closest("[data-fc-product]");
      }
      var detail = productDetail(root, product, panelCta ? "panel-cta" : "product-cta");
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

    window.addEventListener("resize", function () {
      if (!panel.hidden && activeProductId) {
        positionPanel(hotspotById(activeProductId));
      }
    }, { passive: true });

    root.dispatchEvent(new CustomEvent("fc:component-ready", {
      bubbles: true,
      detail: {
        component: "shoppable-lookbook",
        instanceId: root.dataset.fcInstanceId,
        productCount: products.length,
        hotspotCount: hotspots.length
      }
    }));
  }

  function initAll() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-fc-lookbook]"), initLookbook);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll, { once: true });
  } else {
    initAll();
  }
})();
