(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var roots = document.querySelectorAll("[data-iwt-lc-reveal]");

  roots.forEach(function (root) {
    var items = root.querySelectorAll("[data-iwt-reveal]");
    if (!items.length || reduceMotion.matches || !("IntersectionObserver" in window)) {
      return;
    }

    root.classList.add("iwt-lc--reveal-enabled");
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-inview");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });

    items.forEach(function (item) {
      observer.observe(item);
    });
  });
})();
