/* ==========================================================================
   FC-05 — Cinematic Video Product Collection
   Native HTML5 video with responsive source activation and user control.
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
      component: "cinematic-video-collection",
      instanceId: root.dataset.fcInstanceId || "",
      productId: product ? product.getAttribute("data-product-id") : "",
      productName: name ? name.textContent.trim() : "",
      price: price ? price.getAttribute("value") || price.textContent.trim() : "",
      url: link ? link.href : "",
      trigger: trigger || ""
    };
  }

  function initVideoCollection(root) {
    if (root.dataset.fcVideoInitialized === "true") return;
    root.dataset.fcVideoInitialized = "true";

    instanceCount += 1;
    if (!root.dataset.fcInstanceId) {
      root.dataset.fcInstanceId = "cinematic-video-collection-" + instanceCount;
    }

    var shell = root.querySelector("[data-fc-video-shell]");
    var video = root.querySelector("[data-fc-video-element]");
    var toggle = root.querySelector("[data-fc-video-toggle]");
    var status = root.querySelector("[data-fc-video-status]");
    var products = Array.prototype.slice.call(root.querySelectorAll("[data-fc-product]"));
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var mobileMedia = window.matchMedia("(max-width: 767px)");
    var activeVariant = "";
    var sourcesActivated = false;
    var inViewport = false;
    var userPaused = false;
    var playRequested = false;

    if (!shell || !video) return;

    root.classList.add("fc-video--enhanced");

    if (toggle) {
      video.removeAttribute("controls");
      toggle.hidden = false;
    }

    function animationsAllowed() {
      return root.getAttribute("data-fc-animations") !== "off" && !reduceMotion.matches;
    }

    function autoplayAllowed() {
      return root.getAttribute("data-fc-autoplay") !== "false" && animationsAllowed();
    }

    function desiredVariant() {
      return mobileMedia.matches ? "mobile" : "desktop";
    }

    function clearSources() {
      Array.prototype.slice.call(video.querySelectorAll("source")).forEach(function (source) {
        source.remove();
      });
      video.removeAttribute("src");
    }

    function appendSource(src, type) {
      if (!src) return;
      var source = document.createElement("source");
      source.src = src;
      source.type = type;
      video.appendChild(source);
    }

    function prepareVariant() {
      var variant = desiredVariant();
      var wasActive = activeVariant === variant && sourcesActivated;
      activeVariant = variant;
      sourcesActivated = false;
      clearSources();

      if (variant === "mobile") {
        video.width = 720;
        video.height = 1280;
      } else {
        video.width = 1280;
        video.height = 720;
      }

      shell.setAttribute("data-active-variant", variant);
      if (wasActive) activateSources();
    }

    function activateSources() {
      if (sourcesActivated) return;
      clearSources();
      if (activeVariant === "mobile") {
        appendSource(video.getAttribute("data-mobile-webm"), "video/webm");
        appendSource(video.getAttribute("data-mobile-mp4"), "video/mp4");
      } else {
        appendSource(video.getAttribute("data-desktop-webm"), "video/webm");
        appendSource(video.getAttribute("data-desktop-mp4"), "video/mp4");
      }
      video.load();
      sourcesActivated = true;
    }

    function videoStateDetail(state, trigger) {
      return {
        component: "cinematic-video-collection",
        instanceId: root.dataset.fcInstanceId,
        state: state,
        trigger: trigger || "",
        variant: activeVariant,
        muted: video.muted,
        reducedMotion: reduceMotion.matches
      };
    }

    function dispatchVideoState(state, trigger) {
      root.dispatchEvent(new CustomEvent("fc:video-state-change", {
        bubbles: true,
        detail: videoStateDetail(state, trigger)
      }));
    }

    function updateToggle() {
      if (!toggle) return;
      var playing = !video.paused && !video.ended;
      var playIcon = toggle.querySelector(".fc-video__icon-play");
      var pauseIcon = toggle.querySelector(".fc-video__icon-pause");
      toggle.setAttribute("aria-label", playing ? "Pause video" : "Play video");
      if (playIcon) playIcon.hidden = playing;
      if (pauseIcon) pauseIcon.hidden = !playing;
      if (status) status.textContent = playing ? "Video playing" : "Video paused";
    }

    function playVideo(trigger) {
      activateSources();
      playRequested = true;
      var promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(function () {
          playRequested = false;
          updateToggle();
          dispatchVideoState("autoplay-blocked", trigger);
        });
      }
    }

    function pauseVideo(trigger) {
      if (!video.paused) {
        video.pause();
        dispatchVideoState("paused", trigger);
      }
      updateToggle();
    }

    function maybeAutoplay(trigger) {
      if (!inViewport || userPaused || !autoplayAllowed()) return;
      playVideo(trigger || "viewport-autoplay");
    }

    if (toggle) {
      toggle.addEventListener("click", function () {
        if (video.paused || video.ended) {
          userPaused = false;
          playVideo("user-play");
        } else {
          userPaused = true;
          pauseVideo("user-pause");
        }
      });
    }

    video.addEventListener("play", function () {
      updateToggle();
      dispatchVideoState("playing", playRequested ? "play-request" : "native-play");
      playRequested = false;
    });
    video.addEventListener("pause", updateToggle);
    video.addEventListener("ended", updateToggle);
    video.addEventListener("error", function () {
      updateToggle();
      dispatchVideoState("error", "media-error");
    });

    prepareVariant();
    updateToggle();

    if ("IntersectionObserver" in window) {
      var activationObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          activateSources();
          activationObserver.unobserve(shell);
        });
      }, { rootMargin: "300px 0px", threshold: 0 });
      activationObserver.observe(shell);

      var playbackObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          inViewport = entry.isIntersecting;
          if (entry.isIntersecting) {
            activateSources();
            maybeAutoplay("viewport-autoplay");
          } else if (!video.paused) {
            pauseVideo("out-of-viewport");
          }
        });
      }, { threshold: 0.22 });
      playbackObserver.observe(shell);
    } else {
      inViewport = true;
      activateSources();
      maybeAutoplay("initial-autoplay");
    }

    if (typeof mobileMedia.addEventListener === "function") {
      mobileMedia.addEventListener("change", function () {
        var wasPlaying = !video.paused && !video.ended;
        prepareVariant();
        activateSources();
        if (wasPlaying && inViewport) playVideo("variant-change");
      });
    }

    if (typeof reduceMotion.addEventListener === "function") {
      reduceMotion.addEventListener("change", function () {
        if (reduceMotion.matches) {
          pauseVideo("reduced-motion");
        } else {
          maybeAutoplay("motion-preference-change");
        }
      });
    }

    var attributeObserver = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        if (mutation.attributeName === "data-fc-animations" || mutation.attributeName === "data-fc-autoplay") {
          if (!autoplayAllowed()) {
            pauseVideo("configuration-change");
          } else {
            maybeAutoplay("configuration-change");
          }
        }
      });
    });
    attributeObserver.observe(root, { attributes: true, attributeFilter: ["data-fc-animations", "data-fc-autoplay"] });

    if ("IntersectionObserver" in window && animationsAllowed()) {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
      products.forEach(function (product) {
        revealObserver.observe(product);
      });
    } else {
      products.forEach(function (product) {
        product.classList.add("is-visible");
      });
    }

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
        component: "cinematic-video-collection",
        instanceId: root.dataset.fcInstanceId,
        productCount: products.length,
        videoVariant: activeVariant
      }
    }));
  }

  function initAll() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-fc-video]"), initVideoCollection);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll, { once: true });
  } else {
    initAll();
  }
})();
