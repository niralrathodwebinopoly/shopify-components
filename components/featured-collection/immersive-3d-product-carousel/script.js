/* ==========================================================================
   FC-02 — Immersive 3D Product Carousel
   Native scroll-snap baseline with instance-scoped spatial enhancement.
   No dependencies.
   ========================================================================== */

(function () {
  "use strict";

  var instanceCount = 0;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function productDetail(root, product, trigger) {
    var link = product ? product.querySelector("[data-fc-product-link]") : null;
    var name = product ? product.querySelector("[data-fc-product-name]") : null;
    var price = product ? product.querySelector("[data-fc-product-price]") : null;
    return {
      component: "immersive-3d-carousel",
      instanceId: root.dataset.fcInstanceId || "",
      productId: product ? product.getAttribute("data-product-id") : "",
      productName: name ? name.textContent.trim() : "",
      price: price ? price.getAttribute("value") || price.textContent.trim() : "",
      url: link ? link.href : "",
      trigger: trigger || ""
    };
  }

  function initCarousel(root) {
    if (root.dataset.fc3dInitialized === "true") return;
    root.dataset.fc3dInitialized = "true";

    instanceCount += 1;
    if (!root.dataset.fcInstanceId) {
      root.dataset.fcInstanceId = "immersive-3d-carousel-" + instanceCount;
    }

    var viewport = root.querySelector("[data-fc-carousel-viewport]");
    var track = root.querySelector("[data-fc-carousel-track]");
    var slides = Array.prototype.slice.call(root.querySelectorAll("[data-fc-slide]"));
    var previousButton = root.querySelector("[data-fc-previous]");
    var nextButton = root.querySelector("[data-fc-next]");
    var markersContainer = root.querySelector("[data-fc-markers]");
    var status = root.querySelector("[data-fc-status]");

    if (!viewport || !track || slides.length === 0) return;

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var activeIndex = 0;
    var slideStep = 1;
    var ticking = false;
    var depthEnabled = false;
    var markers = [];

    root.classList.add("fc-3d--enhanced");

    slides.forEach(function (slide, index) {
      slide.setAttribute("aria-roledescription", "slide");
      slide.setAttribute("aria-label", slide.getAttribute("data-position-label") || ((index + 1) + " of " + slides.length));
    });

    function measure() {
      if (slides.length > 1) {
        var firstRect = slides[0].getBoundingClientRect();
        var secondRect = slides[1].getBoundingClientRect();
        slideStep = Math.max(1, secondRect.left - firstRect.left);
      } else {
        slideStep = Math.max(1, slides[0].getBoundingClientRect().width);
      }
    }

    function motionAllowsDepth() {
      return root.getAttribute("data-fc-animations") !== "off" && !reduceMotion.matches;
    }

    function scrollBehavior() {
      return motionAllowsDepth() ? "smooth" : "auto";
    }

    function cssNumber(name, fallback) {
      var raw = window.getComputedStyle(root).getPropertyValue(name).trim();
      var value = parseFloat(raw);
      return Number.isFinite(value) ? value : fallback;
    }

    function updateFocusability() {
      slides.forEach(function (slide) {
        var isActive = slide.classList.contains("is-active");
        var focusable = Array.prototype.slice.call(slide.querySelectorAll("a, button"));
        focusable.forEach(function (control) {
          if (isActive) {
            control.removeAttribute("tabindex");
          } else {
            control.setAttribute("tabindex", "-1");
          }
        });
      });
    }

    function updateControls() {
      if (previousButton) previousButton.disabled = activeIndex <= 0;
      if (nextButton) nextButton.disabled = activeIndex >= slides.length - 1;
      markers.forEach(function (marker, index) {
        marker.setAttribute("aria-current", index === activeIndex ? "true" : "false");
      });
      if (status) {
        status.textContent = "Showing fragrance " + (activeIndex + 1) + " of " + slides.length;
      }
    }

    function update() {
      measure();
      var rawIndex = clamp(viewport.scrollLeft / slideStep, 0, slides.length - 1);
      var nextActive = clamp(Math.round(rawIndex), 0, slides.length - 1);
      var changed = nextActive !== activeIndex;
      activeIndex = nextActive;

      var depthAmount = cssNumber("--fc-depth-amount", 150);
      var rotationAmount = cssNumber("--fc-rotation-amount", 18);

      slides.forEach(function (slide, index) {
        var offset = clamp(index - rawIndex, -2.25, 2.25);
        var distance = Math.min(Math.abs(offset), 2.25);
        slide.classList.toggle("is-active", index === activeIndex);

        if (depthEnabled) {
          var depth = -Math.min(distance, 1.65) * depthAmount;
          var rotate = offset * -rotationAmount;
          var scale = clamp(1 - distance * 0.045, 0.88, 1);
          var opacity = clamp(1 - distance * 0.18, 0.58, 1);
          slide.style.setProperty("--fc-depth", depth.toFixed(1) + "px");
          slide.style.setProperty("--fc-rotate", rotate.toFixed(2) + "deg");
          slide.style.setProperty("--fc-scale", scale.toFixed(3));
          slide.style.setProperty("--fc-slide-opacity", opacity.toFixed(3));
          slide.style.zIndex = String(100 - Math.round(distance * 10));
        } else {
          slide.style.removeProperty("--fc-depth");
          slide.style.removeProperty("--fc-rotate");
          slide.style.removeProperty("--fc-scale");
          slide.style.removeProperty("--fc-slide-opacity");
          slide.style.removeProperty("z-index");
        }
      });

      updateFocusability();
      updateControls();

      if (changed) {
        var product = slides[activeIndex] ? slides[activeIndex].querySelector("[data-fc-product]") : null;
        root.dispatchEvent(new CustomEvent("fc:product-select", {
          bubbles: true,
          detail: productDetail(root, product, "carousel-change")
        }));
      }
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        update();
      });
    }

    function scrollToIndex(index) {
      measure();
      var target = clamp(index, 0, slides.length - 1);
      viewport.scrollTo({
        left: target * slideStep,
        behavior: scrollBehavior()
      });
      if (target === activeIndex) requestUpdate();
    }

    if (markersContainer) {
      markers = slides.map(function (slide, index) {
        var marker = document.createElement("button");
        var productName = slide.querySelector("[data-fc-product-name]");
        marker.type = "button";
        marker.className = "fc-3d__marker";
        marker.setAttribute("aria-label", "Show fragrance " + (index + 1) + (productName ? ": " + productName.textContent.trim() : ""));
        marker.setAttribute("aria-current", index === 0 ? "true" : "false");
        marker.innerHTML = "<span>Fragrance " + (index + 1) + "</span>";
        marker.addEventListener("click", function () {
          scrollToIndex(index);
        });
        markersContainer.appendChild(marker);
        return marker;
      });
    }

    if (previousButton) {
      previousButton.addEventListener("click", function () {
        scrollToIndex(activeIndex - 1);
      });
    }

    if (nextButton) {
      nextButton.addEventListener("click", function () {
        scrollToIndex(activeIndex + 1);
      });
    }

    root.addEventListener("keydown", function (event) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      var key = event.key;
      if (key === "ArrowLeft") {
        event.preventDefault();
        scrollToIndex(activeIndex - 1);
      } else if (key === "ArrowRight") {
        event.preventDefault();
        scrollToIndex(activeIndex + 1);
      } else if (key === "Home") {
        event.preventDefault();
        scrollToIndex(0);
      } else if (key === "End") {
        event.preventDefault();
        scrollToIndex(slides.length - 1);
      }
    });

    viewport.addEventListener("scroll", requestUpdate, { passive: true });

    window.addEventListener("resize", function () {
      measure();
      viewport.scrollLeft = activeIndex * slideStep;
      requestUpdate();
    }, { passive: true });

    root.addEventListener("click", function (event) {
      var swatch = event.target.closest("[data-fc-swatch]");
      if (swatch && root.contains(swatch)) {
        var group = swatch.closest("[role='group']");
        if (group) {
          Array.prototype.forEach.call(group.querySelectorAll("[data-fc-swatch]"), function (button) {
            var selected = button === swatch;
            button.classList.toggle("is-selected", selected);
            button.setAttribute("aria-pressed", selected ? "true" : "false");
          });
        }
        var swatchProduct = swatch.closest("[data-fc-product]");
        var detail = productDetail(root, swatchProduct, "swatch-select");
        detail.value = swatch.getAttribute("data-value") || swatch.textContent.trim();
        root.dispatchEvent(new CustomEvent("fc:product-select", {
          bubbles: true,
          detail: detail
        }));
        return;
      }

      var link = event.target.closest("a[data-fc-product-cta]");
      if (!link || !root.contains(link)) return;
      var product = link.closest("[data-fc-product]");
      var ctaDetail = productDetail(root, product, "product-cta");
      var customEvent = new CustomEvent("fc:product-cta", {
        bubbles: true,
        cancelable: true,
        detail: ctaDetail
      });
      var allowed = root.dispatchEvent(customEvent);
      if (!allowed) {
        event.preventDefault();
      }
    });

    function refreshDepthMode() {
      depthEnabled = motionAllowsDepth();
      root.classList.toggle("fc-3d--depth-enabled", depthEnabled);
      update();
    }

    if (typeof reduceMotion.addEventListener === "function") {
      reduceMotion.addEventListener("change", refreshDepthMode);
    }

    var attributeObserver = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        if (mutation.attributeName === "data-fc-animations") refreshDepthMode();
      });
    });
    attributeObserver.observe(root, { attributes: true, attributeFilter: ["data-fc-animations"] });

    measure();
    viewport.scrollLeft = 0;
    refreshDepthMode();

    root.dispatchEvent(new CustomEvent("fc:component-ready", {
      bubbles: true,
      detail: {
        component: "immersive-3d-carousel",
        instanceId: root.dataset.fcInstanceId,
        slideCount: slides.length
      }
    }));
  }

  function initAll() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-fc-3d]"), initCarousel);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll, { once: true });
  } else {
    initAll();
  }
})();
