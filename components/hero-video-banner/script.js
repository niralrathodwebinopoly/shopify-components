/* ==========================================================================
   HERO-03 — Hero Video Banner
   Vanilla ES6+. Initializes every .hc-video instance independently.
   No global namespace pollution, no duplicate listeners, safe to embed
   multiple times on one page.
   ========================================================================== */
(function () {
  'use strict';

  var MOBILE_QUERY = '(max-width: 767px)';

  function initHeroVideo(root) {
    /* Prevent duplicate initialization on the same instance */
    if (root.dataset.hcVideoInitialized === 'true') {
      return;
    }
    root.dataset.hcVideoInitialized = 'true';

    var video = root.querySelector('.hc-video__video');
    var control = root.querySelector('.hc-video__control');
    if (!video) {
      return;
    }

    /* Signal that JS is active — reveals the playback control */
    root.classList.add('hc-video--js');

    var mobileQuery = window.matchMedia(MOBILE_QUERY);
    var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    var userPaused = false;   /* true once the visitor explicitly pauses */
    var inView = true;        /* updated by IntersectionObserver */

    function autoplayAllowed() {
      return video.hasAttribute('autoplay') && !motionQuery.matches;
    }

    /* ---------- Responsive source activation ----------
       Copies data-src -> src only for sources whose data-media matches the
       current viewport. Keeps the inactive set empty so no bytes are wasted
       downloading the wrong video. Returns true when the active set changed. */
    function activateSources() {
      var wanted = mobileQuery.matches ? 'mobile' : 'desktop';
      var sources = video.querySelectorAll('source[data-media]');
      var changed = false;

      Array.prototype.forEach.call(sources, function (source) {
        var dataSrc = source.getAttribute('data-src');
        if (source.getAttribute('data-media') === wanted) {
          if (dataSrc && source.getAttribute('src') !== dataSrc) {
            source.setAttribute('src', dataSrc);
            changed = true;
          }
        } else if (source.hasAttribute('src')) {
          source.removeAttribute('src');
          changed = true;
        }
      });

      return changed;
    }

    function syncControl() {
      if (!control) {
        return;
      }
      var playing = !video.paused && !video.ended;
      control.setAttribute('aria-pressed', playing ? 'true' : 'false');
      control.setAttribute('aria-label', playing ? 'Pause background video' : 'Play background video');
    }

    function attemptPlay() {
      var promise = video.play();
      if (promise && typeof promise.catch === 'function') {
        /* Autoplay can be blocked by browser policy — the poster and content
           remain visible, and the control flips to its play state. */
        promise.catch(function () {
          syncControl();
        });
      }
    }

    function shouldBePlaying() {
      return !userPaused && inView && autoplayAllowed();
    }

    /* ---------- Initial activation ---------- */
    activateSources();
    video.load();

    if (autoplayAllowed()) {
      attemptPlay();
    } else {
      /* Reduced motion or autoplay disabled: hold on the first frame */
      video.pause();
    }
    syncControl();

    /* ---------- Playback control ---------- */
    if (control) {
      control.addEventListener('click', function () {
        if (video.paused || video.ended) {
          userPaused = false;
          attemptPlay();
        } else {
          userPaused = true;
          video.pause();
        }
        syncControl();
      });
    }

    video.addEventListener('play', syncControl);
    video.addEventListener('playing', syncControl);
    video.addEventListener('pause', syncControl);
    video.addEventListener('canplay', syncControl);

    /* ---------- Pause when outside the viewport ---------- */
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.target !== root) {
            return;
          }
          inView = entry.isIntersecting;
          if (!inView) {
            if (!video.paused) {
              video.pause();
            }
          } else if (shouldBePlaying()) {
            attemptPlay();
          }
          syncControl();
        });
      }, { threshold: 0.15 });
      observer.observe(root);
    }

    /* ---------- React to viewport crossing the mobile breakpoint ---------- */
    function onBreakpointChange() {
      var wasPlaying = !video.paused;
      if (activateSources()) {
        video.load();
        if (wasPlaying || shouldBePlaying()) {
          attemptPlay();
        }
      }
    }

    if (typeof mobileQuery.addEventListener === 'function') {
      mobileQuery.addEventListener('change', onBreakpointChange);
    } else if (typeof mobileQuery.addListener === 'function') {
      mobileQuery.addListener(onBreakpointChange);
    }

    /* ---------- Respect changes to reduced-motion preference ---------- */
    function onMotionChange() {
      if (motionQuery.matches) {
        video.pause();
      } else if (shouldBePlaying()) {
        attemptPlay();
      }
      syncControl();
    }

    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', onMotionChange);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(onMotionChange);
    }

    /* ---------- Graceful failure ----------
       Capture-phase listener catches error events fired on <source> children.
       When nothing can load, hide the video + control; the responsive poster
       behind them remains fully visible with all content and CTAs. */
    video.addEventListener('error', function () {
      if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
        root.classList.add('hc-video--video-error');
      }
    }, true);
  }

  function initAll() {
    var instances = document.querySelectorAll('.hc-video');
    Array.prototype.forEach.call(instances, initHeroVideo);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
